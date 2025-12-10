from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db.models import Q, Avg
import os

from .models import Assignment, Submission, AiAnalysis, SimilarityResult, Review
from .serializers import (
    UserSerializer, AssignmentSerializer, SubmissionSerializer,
    SubmissionListSerializer, AiAnalysisSerializer, 
    SimilarityResultSerializer, ReviewSerializer
)
from .ai.text_extraction import extract_text
from .ai.analysis import analyze_text
from .ai.similarity import compute_similarity, compute_pairwise_similarity

User = get_user_model()


class IsTeacher(permissions.BasePermission):
    """Custom permission to only allow teachers"""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'TEACHER'


class IsStudent(permissions.BasePermission):
    """Custom permission to only allow students"""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'STUDENT'


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register a new user (student or teacher)"""
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Login user and return JWT tokens"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Please provide both username and password'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(
            {'error': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    if not user.check_password(password):
        return Response(
            {'error': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'user': UserSerializer(user).data,
        'tokens': {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """Get current user information"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class AssignmentViewSet(viewsets.ModelViewSet):
    """ViewSet for Assignment CRUD operations"""
    serializer_class = AssignmentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'TEACHER':
            return Assignment.objects.filter(created_by=user)
        else:
            return Assignment.objects.filter(is_active=True)
    
    def perform_create(self, serializer):
        if self.request.user.role != 'TEACHER':
            raise permissions.PermissionDenied("Only teachers can create assignments")
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['get'])
    def submissions(self, request, pk=None):
        """Get all submissions for an assignment (teacher only)"""
        if request.user.role != 'TEACHER':
            return Response(
                {'error': 'Only teachers can view all submissions'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        assignment = self.get_object()
        submissions = assignment.submissions.all()
        serializer = SubmissionListSerializer(submissions, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        """Submit an assignment (student only)"""
        if request.user.role != 'STUDENT':
            return Response(
                {'error': 'Only students can submit assignments'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        assignment = self.get_object()
        
        # Check if already submitted
        existing = Submission.objects.filter(
            assignment=assignment,
            student=request.user
        ).first()
        
        if existing:
            return Response(
                {'error': 'You have already submitted this assignment'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get uploaded file
        file = request.FILES.get('file')
        if not file:
            return Response(
                {'error': 'No file provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create submission
        submission = Submission.objects.create(
            assignment=assignment,
            student=request.user,
            file=file,
            file_name=file.name,
            file_size=file.size,
            file_type=file.content_type,
            status='SUBMITTED'
        )
        
        serializer = SubmissionSerializer(submission)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class SubmissionViewSet(viewsets.ModelViewSet):
    """ViewSet for Submission operations"""
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'TEACHER':
            return Submission.objects.filter(assignment__created_by=user)
        else:
            return Submission.objects.filter(student=user)
    
    @action(detail=True, methods=['post'])
    def analyze(self, request, pk=None):
        """Run AI analysis on a submission"""
        submission = self.get_object()
        
        # Check permissions
        if request.user.role == 'STUDENT' and submission.student != request.user:
            return Response(
                {'error': 'You can only analyze your own submissions'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Extract text from file
        file_path = submission.file.path
        extracted_text = extract_text(file_path)
        
        if not extracted_text or extracted_text.startswith('['):
            return Response(
                {'error': 'Could not extract text from file'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Analyze text
        analysis_result = analyze_text(extracted_text)
        
        # Create or update AI analysis
        ai_analysis, created = AiAnalysis.objects.update_or_create(
            submission=submission,
            defaults={
                'spelling_score': analysis_result['spelling_score'],
                'grammar_score': analysis_result['grammar_score'],
                'formatting_score': analysis_result['formatting_score'],
                'wording_score': analysis_result['wording_score'],
                'code_score': analysis_result['code_score'],
                'overall_score': analysis_result['overall_score'],
                'issues_json': analysis_result['issues'],
                'suggestions_json': analysis_result['suggestions'],
                'extracted_text': extracted_text[:5000],  # Store first 5000 chars
                'has_code': analysis_result['has_code'],
                'word_count': analysis_result['word_count']
            }
        )
        
        # Update submission status
        submission.status = 'IN_REVIEW'
        submission.save()
        
        serializer = AiAnalysisSerializer(ai_analysis)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def analysis(self, request, pk=None):
        """Get AI analysis for a submission"""
        submission = self.get_object()
        
        try:
            ai_analysis = submission.ai_analysis
            serializer = AiAnalysisSerializer(ai_analysis)
            return Response(serializer.data)
        except AiAnalysis.DoesNotExist:
            return Response(
                {'error': 'No analysis available. Please run analysis first.'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['get'])
    def similarity(self, request, pk=None):
        """Get similarity results for a submission"""
        submission = self.get_object()
        
        try:
            similarity_result = submission.similarity_result
            serializer = SimilarityResultSerializer(similarity_result)
            return Response(serializer.data)
        except SimilarityResult.DoesNotExist:
            return Response(
                {'error': 'No similarity analysis available'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def review(self, request, pk=None):
        """Submit a review for a submission (teacher only)"""
        if request.user.role != 'TEACHER':
            return Response(
                {'error': 'Only teachers can review submissions'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        submission = self.get_object()
        
        # Create review
        review = Review.objects.create(
            submission=submission,
            reviewer=request.user,
            comments=request.data.get('comments', ''),
            final_grade=request.data.get('final_grade', 0),
            status=request.data.get('status', 'NEEDS_CHANGES')
        )
        
        # Update submission
        submission.grade = review.final_grade
        
        status_mapping = {
            'APPROVED': 'GRADED',
            'REJECTED': 'REVISION_REQUIRED',
            'NEEDS_CHANGES': 'REVISION_REQUIRED'
        }
        submission.status = status_mapping.get(review.status, 'IN_REVIEW')
        submission.save()
        
        serializer = ReviewSerializer(review)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsTeacher])
def compute_assignment_similarity(request, assignment_id):
    """Compute similarity for all submissions in an assignment"""
    assignment = get_object_or_404(Assignment, id=assignment_id)
    
    # Get all submissions with AI analysis
    submissions = Submission.objects.filter(
        assignment=assignment,
        ai_analysis__isnull=False
    ).select_related('ai_analysis', 'student')
    
    if submissions.count() < 2:
        return Response(
            {'error': 'Need at least 2 analyzed submissions to compute similarity'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Prepare texts for comparison
    texts_dict = {}
    for sub in submissions:
        texts_dict[sub.id] = {
            'text': sub.ai_analysis.extracted_text,
            'student_name': sub.student.get_full_name() or sub.student.username
        }
    
    # Compute pairwise similarity
    results = compute_pairwise_similarity(texts_dict)
    
    # Save results
    for submission_id, similarity_data in results.items():
        submission = Submission.objects.get(id=submission_id)
        
        SimilarityResult.objects.update_or_create(
            submission=submission,
            defaults={
                'similarity_percentage': similarity_data['similarity_percentage'],
                'matched_submissions': similarity_data['matches']
            }
        )
    
    return Response({
        'message': f'Similarity computed for {len(results)} submissions',
        'results': results
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics based on user role"""
    user = request.user
    
    if user.role == 'TEACHER':
        assignments_count = Assignment.objects.filter(created_by=user).count()
        submissions_count = Submission.objects.filter(assignment__created_by=user).count()
        pending_reviews = Submission.objects.filter(
            assignment__created_by=user,
            status='IN_REVIEW'
        ).count()
        high_similarity = SimilarityResult.objects.filter(
            submission__assignment__created_by=user,
            similarity_level='HIGH'
        ).count()
        
        return Response({
            'total_assignments': assignments_count,
            'total_submissions': submissions_count,
            'pending_reviews': pending_reviews,
            'high_similarity_alerts': high_similarity
        })
    
    else:  # Student
        total_assignments = Assignment.objects.filter(is_active=True).count()
        submissions_count = Submission.objects.filter(student=user).count()
        pending = total_assignments - submissions_count
        graded = Submission.objects.filter(student=user, status='GRADED').count()
        
        avg_grade = Submission.objects.filter(
            student=user,
            grade__isnull=False
        ).aggregate(avg=Avg('grade'))['avg'] or 0
        
        return Response({
            'total_assignments': total_assignments,
            'submitted': submissions_count,
            'pending': pending,
            'graded': graded,
            'average_grade': round(float(avg_grade), 2)
        })

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Assignment, Submission, AiAnalysis, SimilarityResult, Review

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'password', 'first_name', 
            'last_name', 'role', 'phone', 'profile_picture', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """Minimal user info for nested serialization"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role']


class AssignmentSerializer(serializers.ModelSerializer):
    """Serializer for Assignment model"""
    created_by = UserProfileSerializer(read_only=True)
    submissions_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Assignment
        fields = [
            'id', 'title', 'description', 'created_by', 'due_date',
            'allowed_file_types', 'max_file_size', 'created_at',
            'updated_at', 'is_active', 'submissions_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_submissions_count(self, obj):
        return obj.submissions.count()


class AiAnalysisSerializer(serializers.ModelSerializer):
    """Serializer for AI Analysis"""
    class Meta:
        model = AiAnalysis
        fields = [
            'id', 'spelling_score', 'grammar_score', 'formatting_score',
            'wording_score', 'code_score', 'overall_score', 'issues_json',
            'suggestions_json', 'has_code', 'word_count', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class SimilarityResultSerializer(serializers.ModelSerializer):
    """Serializer for Similarity Results"""
    class Meta:
        model = SimilarityResult
        fields = [
            'id', 'similarity_percentage', 'similarity_level',
            'matched_submissions', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    """Serializer for Reviews"""
    reviewer = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'id', 'submission', 'reviewer', 'comments',
            'final_grade', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SubmissionSerializer(serializers.ModelSerializer):
    """Serializer for Submissions"""
    student = UserProfileSerializer(read_only=True)
    assignment_details = AssignmentSerializer(source='assignment', read_only=True)
    ai_analysis = AiAnalysisSerializer(read_only=True)
    similarity_result = SimilarityResultSerializer(read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    
    class Meta:
        model = Submission
        fields = [
            'id', 'assignment', 'assignment_details', 'student',
            'file', 'file_name', 'file_size', 'file_type',
            'status', 'grade', 'created_at', 'updated_at',
            'ai_analysis', 'similarity_result', 'reviews'
        ]
        read_only_fields = [
            'id', 'student', 'file_name', 'file_size', 
            'file_type', 'created_at', 'updated_at'
        ]
    
    def validate_file(self, value):
        """Validate file size and type"""
        if value.size > 10485760:  # 10MB
            raise serializers.ValidationError("File size cannot exceed 10MB")
        return value


class SubmissionListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing submissions"""
    student = UserProfileSerializer(read_only=True)
    assignment_title = serializers.CharField(source='assignment.title', read_only=True)
    has_ai_analysis = serializers.SerializerMethodField()
    similarity_level = serializers.CharField(
        source='similarity_result.similarity_level',
        read_only=True,
        default='N/A'
    )
    
    class Meta:
        model = Submission
        fields = [
            'id', 'assignment', 'assignment_title', 'student',
            'file_name', 'status', 'grade', 'created_at',
            'has_ai_analysis', 'similarity_level'
        ]
    
    def get_has_ai_analysis(self, obj):
        return hasattr(obj, 'ai_analysis')

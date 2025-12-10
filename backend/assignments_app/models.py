from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import FileExtensionValidator
from django.conf import settings


class User(AbstractUser):
    """Extended user model with role support"""
    ROLE_CHOICES = (
        ('STUDENT', 'Student'),
        ('TEACHER', 'Teacher'),
    )
    
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='STUDENT')
    phone = models.CharField(max_length=15, blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.username} ({self.role})"


class Assignment(models.Model):
    """Assignment created by teachers"""
    title = models.CharField(max_length=255)
    description = models.TextField()
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_assignments',
        limit_choices_to={'role': 'TEACHER'}
    )
    due_date = models.DateTimeField()
    allowed_file_types = models.JSONField(
        default=list,
        help_text="List of allowed file extensions: ['pdf', 'docx', 'pptx', etc.]"
    )
    max_file_size = models.IntegerField(
        default=10485760,
        help_text="Maximum file size in bytes (default 10MB)"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title


class Submission(models.Model):
    """Student submissions for assignments"""
    STATUS_CHOICES = (
        ('NOT_SUBMITTED', 'Not Submitted'),
        ('SUBMITTED', 'Submitted'),
        ('IN_REVIEW', 'In Review'),
        ('GRADED', 'Graded'),
        ('REVISION_REQUIRED', 'Revision Required'),
    )
    
    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='submissions',
        limit_choices_to={'role': 'STUDENT'}
    )
    file = models.FileField(
        upload_to='submissions/%Y/%m/%d/',
        validators=[FileExtensionValidator(
            allowed_extensions=settings.ALLOWED_FILE_EXTENSIONS
        )]
    )
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()
    file_type = models.CharField(max_length=50)
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='SUBMITTED'
    )
    grade = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['assignment', 'student']
    
    def __str__(self):
        return f"{self.student.username} - {self.assignment.title}"


class AiAnalysis(models.Model):
    """AI analysis results for submissions"""
    submission = models.OneToOneField(
        Submission,
        on_delete=models.CASCADE,
        related_name='ai_analysis'
    )
    
    spelling_score = models.IntegerField(default=0, help_text="0-100")
    grammar_score = models.IntegerField(default=0, help_text="0-100")
    formatting_score = models.IntegerField(default=0, help_text="0-100")
    wording_score = models.IntegerField(default=0, help_text="0-100")
    code_score = models.IntegerField(default=0, help_text="0-100, N/A if no code")
    overall_score = models.IntegerField(default=0, help_text="0-100")
    
    issues_json = models.JSONField(
        default=list,
        help_text="List of detected issues: [{type, message, line, severity}]"
    )
    suggestions_json = models.JSONField(
        default=list,
        help_text="List of suggestions: [{category, suggestion, priority}]"
    )
    
    extracted_text = models.TextField(blank=True, help_text="Extracted text from file")
    has_code = models.BooleanField(default=False)
    word_count = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "AI Analyses"
    
    def __str__(self):
        return f"Analysis for {self.submission}"


class SimilarityResult(models.Model):
    """Plagiarism/similarity detection results"""
    SIMILARITY_LEVEL_CHOICES = (
        ('LOW', 'Low (0-30%)'),
        ('MEDIUM', 'Medium (31-60%)'),
        ('HIGH', 'High (61-100%)'),
    )
    
    submission = models.OneToOneField(
        Submission,
        on_delete=models.CASCADE,
        related_name='similarity_result'
    )
    
    similarity_percentage = models.FloatField(default=0.0)
    similarity_level = models.CharField(
        max_length=10,
        choices=SIMILARITY_LEVEL_CHOICES,
        default='LOW'
    )
    
    matched_submissions = models.JSONField(
        default=list,
        help_text="List of matches: [{submission_id, student_name, percentage}]"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        if self.similarity_percentage <= 30:
            self.similarity_level = 'LOW'
        elif self.similarity_percentage <= 60:
            self.similarity_level = 'MEDIUM'
        else:
            self.similarity_level = 'HIGH'
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Similarity for {self.submission}: {self.similarity_percentage}%"


class Review(models.Model):
    """Teacher reviews for submissions"""
    STATUS_CHOICES = (
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('NEEDS_CHANGES', 'Needs Changes'),
    )
    
    submission = models.ForeignKey(
        Submission,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews_given',
        limit_choices_to={'role': 'TEACHER'}
    )
    
    comments = models.TextField()
    final_grade = models.DecimalField(max_digits=5, decimal_places=2)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='NEEDS_CHANGES'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Review by {self.reviewer.username} for {self.submission}"

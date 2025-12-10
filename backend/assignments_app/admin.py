from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Assignment, Submission, AiAnalysis, SimilarityResult, Review


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'role', 'first_name', 'last_name', 'is_staff']
    list_filter = ['role', 'is_staff', 'is_active']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone', 'profile_picture')}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone')}),
    )


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ['title', 'created_by', 'due_date', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['title', 'description']
    date_hierarchy = 'created_at'


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ['id', 'student', 'assignment', 'status', 'grade', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['student__username', 'assignment__title']
    date_hierarchy = 'created_at'


@admin.register(AiAnalysis)
class AiAnalysisAdmin(admin.ModelAdmin):
    list_display = ['submission', 'overall_score', 'spelling_score', 'grammar_score', 'has_code']
    list_filter = ['has_code']
    search_fields = ['submission__student__username']


@admin.register(SimilarityResult)
class SimilarityResultAdmin(admin.ModelAdmin):
    list_display = ['submission', 'similarity_percentage', 'similarity_level', 'created_at']
    list_filter = ['similarity_level']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['submission', 'reviewer', 'final_grade', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['submission__student__username', 'reviewer__username']
    date_hierarchy = 'created_at'

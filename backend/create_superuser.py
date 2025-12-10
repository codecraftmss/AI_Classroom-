import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ai_classroom_backend.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

# Create superuser if it doesn't exist
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@aiclassroom.com',
        password='admin123',
        first_name='Admin',
        last_name='User',
        role='TEACHER'
    )
    print('✅ Superuser created successfully!')
    print('Username: admin')
    print('Password: admin123')
    print('Email: admin@aiclassroom.com')
else:
    print('ℹ️ Superuser already exists')

from celery import shared_task
from rest_framework_simplejwt.tokens import AccessToken
from django.core.mail import send_mail
from django.conf import settings


@shared_task
def send_mail_to_queue(user, frontend_url):
    subject = "Verify your email"
    message = f"Click the link to verify your email:\n{frontend_url}"
    send_mail(
        subject,
        message,
        settings.EMAIL_HOST_USER,
        [user["email"]],
        fail_silently=False,
    )
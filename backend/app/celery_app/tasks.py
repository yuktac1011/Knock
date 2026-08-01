import asyncio
from app.celery_app.celery import celery_app
import requests

@celery_app.task(name="tasks.trigger_n8n_webhook")
def trigger_n8n_webhook_task(webhook_url: str, payload: dict):
    """Async background task to invoke n8n webhook out-of-band (REQ-3.8.1)."""
    try:
        response = requests.post(webhook_url, json=payload, timeout=5)
        return {"status": response.status_code, "response": response.text}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@celery_app.task(name="tasks.decay_trust_scores_job")
def decay_trust_scores_job():
    """Periodic job for trust score recovery and decay calculation."""
    # Will be tied into continuous decay logic
    return {"status": "success", "processed": True}
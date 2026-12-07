import os


def api_base() -> str:
    """Base URL of the backend API.

    Read at call time rather than import time so that values loaded by
    ``load_dotenv()`` in ``main`` (which runs after imports) are picked up.
    """
    return os.environ.get("SERVER_URL", "http://localhost:8000")

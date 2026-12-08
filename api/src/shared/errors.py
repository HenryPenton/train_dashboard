import functools
import inspect
from collections.abc import Callable
from typing import Any

from fastapi import HTTPException

from src.shared.logging.logger_utils import get_logger


def http_500_on_error(
    logger_name: str, message: str
) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    """
    Route decorator: log and turn any unexpected exception into a 500.

    HTTPExceptions raised by the route (e.g. an explicit 404) pass through
    unchanged. Sync routes stay sync so FastAPI still runs them in its
    threadpool; functools.wraps keeps the signature FastAPI inspects for
    dependencies and parameters.
    """

    def to_http_500(e: Exception) -> HTTPException:
        get_logger(logger_name).error(f"{message}: {e}")
        return HTTPException(status_code=500, detail=str(e))

    def decorator(func: Callable[..., Any]) -> Callable[..., Any]:
        if inspect.iscoroutinefunction(func):

            @functools.wraps(func)
            async def async_wrapper(*args: Any, **kwargs: Any) -> Any:
                try:
                    return await func(*args, **kwargs)
                except HTTPException:
                    raise
                except Exception as e:
                    raise to_http_500(e) from e

            return async_wrapper

        @functools.wraps(func)
        def sync_wrapper(*args: Any, **kwargs: Any) -> Any:
            try:
                return func(*args, **kwargs)
            except HTTPException:
                raise
            except Exception as e:
                raise to_http_500(e) from e

        return sync_wrapper

    return decorator

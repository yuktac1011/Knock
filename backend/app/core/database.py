import asyncpg
import logging
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

logger = logging.getLogger("uvicorn")

Base = declarative_base()

def get_engine(db_url: str):
    is_sqlite = db_url.startswith("sqlite")
    kwargs = {"echo": False, "future": True}
    if not is_sqlite:
        kwargs.update({"pool_size": 20, "max_overflow": 10, "pool_pre_ping": True})
    return create_async_engine(db_url, **kwargs)

# Global engine reference (default to config settings, fallback to SQLite if needed)
current_db_url = settings.ASYNC_DATABASE_URL
engine = get_engine(current_db_url)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

async def ensure_database_exists():
    global engine, AsyncSessionLocal, current_db_url
    if "sqlite" in settings.ASYNC_DATABASE_URL:
        return

    # If full DATABASE_URL is provided (e.g., production/Render), the DB already exists.
    # We just test the connection using asyncpg.
    if settings.DATABASE_URL:
        try:
            # asyncpg needs postgres:// instead of postgresql+asyncpg://
            raw_url = settings.ASYNC_DATABASE_URL.replace("postgresql+asyncpg://", "postgres://", 1)
            conn = await asyncpg.connect(raw_url)
            await conn.close()
            logger.info("Connected successfully to production database via DATABASE_URL.")
            return
        except Exception as e:
            logger.error(f"Failed to connect to DATABASE_URL: {e}")
            raise  # In production, we should crash if the DB is unreachable, not fallback to local SQLite.

    # Local development: Attempt PostgreSQL auto-creation or fallback
    try:
        # Test connection
        conn = await asyncpg.connect(
            user=settings.POSTGRES_USER,
            password=settings.POSTGRES_PASSWORD,
            host=settings.POSTGRES_HOST,
            port=settings.POSTGRES_PORT,
            database=settings.POSTGRES_DB
        )
        await conn.close()
        logger.info(f"Connected successfully to PostgreSQL database '{settings.POSTGRES_DB}'.")
    except asyncpg.exceptions.InvalidCatalogNameError:
        logger.warning(f"Database '{settings.POSTGRES_DB}' does not exist. Attempting auto-creation...")
        try:
            sys_conn = await asyncpg.connect(
                user=settings.POSTGRES_USER,
                password=settings.POSTGRES_PASSWORD,
                host=settings.POSTGRES_HOST,
                port=settings.POSTGRES_PORT,
                database="postgres"
            )
            await sys_conn.execute(f'CREATE DATABASE "{settings.POSTGRES_DB}"')
            await sys_conn.close()
            logger.info(f"PostgreSQL database '{settings.POSTGRES_DB}' created successfully!")
        except Exception as e:
            logger.error(f"Failed to auto-create PostgreSQL database '{settings.POSTGRES_DB}': {e}. Falling back to SQLite.")
            current_db_url = "sqlite+aiosqlite:///./nulltrust.db"
            engine = get_engine(current_db_url)
            AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    except Exception as e:
        logger.warning(f"Could not connect to PostgreSQL on {settings.POSTGRES_HOST}:{settings.POSTGRES_PORT} ({e}). Falling back to SQLite dev database.")
        current_db_url = "sqlite+aiosqlite:///./nulltrust.db"
        engine = get_engine(current_db_url)
        AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
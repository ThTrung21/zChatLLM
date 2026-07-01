import httpx

from app.core.config import settings


class OllamaError(RuntimeError):
    pass


class OllamaService:
    def __init__(self) -> None:
        self._base_url = settings.ollama_url.rstrip("/")
        self._model = settings.ollama_model
        self._timeout = settings.ollama_timeout_seconds

    def _client(self, timeout: float) -> httpx.AsyncClient:
        # Ollama is expected to be a local service, so ignore proxy/SSL env
        # overrides that can break localhost calls when misconfigured.
        return httpx.AsyncClient(timeout=timeout, trust_env=False)

    async def chat(self, messages: list[dict[str, str]]) -> str:
        payload = {
            "model": self._model,
            "messages": messages,
            "stream": False,
            "think": False,
        }
        try:
            async with self._client(self._timeout) as client:
                response = await client.post(f"{self._base_url}/api/chat", json=payload)
                response.raise_for_status()
        except httpx.HTTPError as exc:
            raise OllamaError("The language model is currently unavailable") from exc

        try:
            content = response.json()["message"]["content"].strip()
        except (KeyError, TypeError, ValueError) as exc:
            raise OllamaError("The language model returned an invalid response") from exc

        if not content:
            raise OllamaError("The language model returned an empty response")
        return content

    async def healthcheck(self) -> bool:
        try:
            async with self._client(3.0) as client:
                response = await client.get(f"{self._base_url}/api/tags")
                return response.is_success
        except httpx.HTTPError:
            return False


ollama_service = OllamaService()

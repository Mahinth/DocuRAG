
from app.services.llm_service import LLMService


llm = LLMService()

answer = llm.generate_response(
    "Explain Retrieval-Augmented Generation in three simple sentences."
)

print("\nLLM Response:")
print(answer)

assert len(answer) > 0

print("\nLLM test passed!")

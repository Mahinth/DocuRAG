
from app.services.embedding_service import EmbeddingService


def main():

    embedding_service = EmbeddingService()

    texts = [
        "Python is a programming language.",
        "Java is used for backend development.",
        "The weather is sunny today."
    ]

    embeddings = embedding_service.generate_embeddings(texts)

    print("\nEmbedding results:")

    for index, embedding in enumerate(embeddings):
        print(f"Text {index + 1}")
        print(f"Vector dimensions: {len(embedding)}")
        print(f"First 5 values: {embedding[:5]}")
        print()

    assert len(embeddings) == 3
    assert all(len(vector) == 384 for vector in embeddings)

    print("Embedding test passed!")


if __name__ == "__main__":
    main()

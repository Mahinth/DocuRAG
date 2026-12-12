
from app.services.chunker import create_chunks


def test_chunk_generation():

    sample_pages = [
        {
            "text": "This is a sample document. " * 100,
            "page": 1
        }
    ]

    chunks = create_chunks(
        sample_pages,
        chunk_size=800,
        chunk_overlap=150
    )

    assert len(chunks) > 1

    for chunk in chunks:
        assert chunk["text"]
        assert chunk["page"] == 1

    print("Chunking test passed!")


if __name__ == "__main__":
    test_chunk_generation()

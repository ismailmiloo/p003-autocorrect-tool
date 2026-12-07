# Retained CLI demonstration

Actual stdout from the verified frozen archive run, not invented output or a screenshot. This is a CLI/library project; no GUI is claimed. Machine-specific launcher paths are omitted.

## CLI

Exit code: 0

```text
{
  "source_id": 3,
  "algorithm": "Levenshtein edit distance + illustrative frequency",
  "input": "the bok is red",
  "output": "the book is red",
  "changes": [
    {
      "original": "bok",
      "replacement": "book",
      "start": 4,
      "end": 7,
      "candidates": [
        {
          "word": "book",
          "frequency": 40,
          "distance": 1
        }
      ]
    }
  ]
}

```

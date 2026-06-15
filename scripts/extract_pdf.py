import fitz # PyMuPDF

def extract_text(pdf_path):
    doc = fitz.open(pdf_path)
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    return full_text

text = extract_text("sharh.pdf")
with open("sharh_text.txt", "w", encoding="utf-8") as f:
    f.write(text)
print(f"Extracted all text: {len(text)} characters.")

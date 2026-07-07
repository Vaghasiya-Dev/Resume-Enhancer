import fitz

doc = fitz.open("d:/Auto Job Apply/server/storage/uploads/0f564f2ecfa12d7c902fbde15fd4bd70.pdf")
page = doc[0]
words = page.get_text("words")
print(f"Total words extracted: {len(words)}")
for w in words:
    # w: (x0, y0, x1, y1, "word", block_no, line_no, word_no)
    print(f"({w[0]:.1f}, {w[1]:.1f}) -> '{w[4]}'")

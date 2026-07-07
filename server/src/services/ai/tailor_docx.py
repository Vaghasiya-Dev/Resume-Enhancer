import sys
import os
import shutil
import re
import docx
from pdf2docx import Converter

def parse_md(md_path):
    with open(md_path, "r", encoding="utf-8") as f:
        content = f.read()

    lines = content.split("\n")
    bullet_map = {}
    current_orig = None
    
    summary_lines = []
    in_summary = False
    
    for line in lines:
        strip_line = line.strip()
        if strip_line.startswith("# Tailored Resume Summary"):
            in_summary = True
            continue
        elif strip_line.startswith("# Bullet Point Optimizations"):
            in_summary = False
            continue
            
        if in_summary:
            summary_lines.append(line)
        
        if strip_line.startswith("- **Original:**"):
            current_orig = strip_line.replace("- **Original:**", "").strip()
        elif strip_line.startswith("- **Tailored:**") and current_orig:
            tailored = strip_line.replace("- **Tailored:**", "").strip()
            # Clean quotes if wrapped
            orig_clean = current_orig.replace('"', '').replace("'", '').strip()
            tail_clean = tailored.replace('"', '').replace("'", '').strip()
            if orig_clean and tail_clean:
                bullet_map[orig_clean] = tail_clean
            current_orig = None
            
    summary = "\n".join(summary_lines).strip()
    return summary, bullet_map

def main():
    if len(sys.argv) < 4:
        print("Usage: python tailor_docx.py <pdf_path> <md_path> <output_path>")
        sys.exit(1)
        
    pdf_path = sys.argv[1]
    md_path = sys.argv[2]
    output_path = sys.argv[3]
    
    temp_docx_path = output_path + ".temp.docx"
    
    try:
        # 1. Convert PDF to DOCX (retaining format)
        print(f"Converting PDF {pdf_path} to temp DOCX...")
        cv = Converter(pdf_path)
        cv.convert(temp_docx_path, start=0, end=None)
        cv.close()
        
        # 2. Parse tailored MD
        print(f"Parsing tailored MD {md_path}...")
        summary, bullet_map = parse_md(md_path)
        print(f"Parsed {len(bullet_map)} bullet point optimizations.")
        
        # 3. Open DOCX and replace bullets
        doc = docx.Document(temp_docx_path)
        
        # Helper to perform replacement on a paragraph
        def replace_paragraph_text(p, tail):
            if p.runs:
                first_run = p.runs[0]
                first_run.text = tail
                for run in p.runs[1:]:
                    run.text = ""
            else:
                p.text = tail
                
        # Fix name spacing if exists
        for p in doc.paragraphs:
            if "DEVVAGHASIYA" in p.text:
                p.text = p.text.replace("DEVVAGHASIYA", "DEV VAGHASIYA")
                
        # Replace in normal paragraphs
        for p in doc.paragraphs:
            p_text_clean = p.text.strip()
            for orig, tail in bullet_map.items():
                if orig in p_text_clean or p_text_clean in orig or (len(orig) > 15 and orig[:30] in p_text_clean):
                    print(f"Replacing paragraph: '{p.text[:40]}...' -> '{tail[:40]}...'")
                    replace_paragraph_text(p, tail)
                    break
                    
        # Replace in tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    for p in cell.paragraphs:
                        p_text_clean = p.text.strip()
                        for orig, tail in bullet_map.items():
                            if orig in p_text_clean or p_text_clean in orig or (len(orig) > 15 and orig[:30] in p_text_clean):
                                print(f"Replacing table paragraph: '{p.text[:40]}...' -> '{tail[:40]}...'")
                                replace_paragraph_text(p, tail)
                                break
                                
        # Save to final output path
        doc.save(output_path)
        print(f"Saved optimized DOCX to {output_path}")
        
    finally:
        # Clean up temp docx
        if os.path.exists(temp_docx_path):
            if os.path.exists(output_path): # Only remove if it was successfully built
                os.remove(temp_docx_path)

if __name__ == "__main__":
    main()

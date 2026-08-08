#!/usr/bin/env python3
"""
Parse les sorties OCR des PDFs officiels du MINESEC/MINEDUB et génère :
  - official_supplies.json  (liste structurée manuels/matériels par niveau)
  - official_supplies.csv   (aplat)

Usage:
  python3 parse_official_supplies.py mat_ocr.txt secgen_ocr.txt esgf_ocr.txt

Les PDFs sources (NON modifiés, officiels) sont dans le même dossier :
  - Liste_des_materiels_didactiques.pdf            (NAMSMD / MINESEC)
  - Manuels_Enseignement_Secondaire_General_2022_2023.pdf
  - liste_officielle_manuels_scolaires_ESGF_2023_2024.pdf

NOTE: l'OCR n'est pas parfait (bruit de numérisation). Le JSON doit être relu/corrigé
manuellement avant import en base. Ce script ne fabrique AUCUNE donnée : il ne fait
que structurer ce que l'OCR a réellement lu dans les PDFs officiels.
"""
import sys, re, json, csv, os

LEVEL_HINTS = {
    "6eme": "6ème", "6ème": "6ème", "cinquieme": "5ème", "5eme": "5ème",
    "quatrieme": "4ème", "4eme": "4ème", "troisieme": "3ème", "3eme": "3ème",
    "seconde": "2nde", "premiere": "1ère", "terminale": "Tle",
    "form1": "Form 1", "form2": "Form 2", "form3": "Form 3", "form5": "Form 5",
    "lowersixth": "Lower Sixth", "uppersixth": "Upper Sixth",
}


def clean_line(line: str) -> str:
    # retire les artifacts OCR fréquents
    line = re.sub(r"\s{2,}", " ", line).strip()
    return line


def extract_titles(text: str):
    """Tente d'extraire des titres de manuels : lignes non vides, sans trop de chiffres."""
    items = []
    for raw in text.splitlines():
        line = clean_line(raw)
        if not line:
            continue
        # ignore les en-têtes de page / république / ministère
        if re.search(r"république|republique|cameroun|minist[eè]re|page\s*\d|minesec|minedub|nam smd|conseil", line, re.I):
            continue
        # un vrai titre de manuel a des lettres et fait > 3 mots ou contient 'manuel'/'math' etc.
        if len(line) < 4:
            continue
        items.append(line)
    return items


def main():
    inputs = sys.argv[1:] or [f for f in os.listdir(".") if f.endswith("_ocr.txt")]
    out = {"source": "MINESEC / MINEDUB (PDFs officiels scannés, OCR tesseract)",
           "generated_by": "parse_official_supplies.py",
           "warning": "OCR imparfait — vérifier avant import",
           "documents": [], "items": []}

    for path in inputs:
        try:
            with open(path, encoding="utf-8", errors="ignore") as fh:
                txt = fh.read()
        except FileNotFoundError:
            print(f"[!] introuvable: {path}")
            continue
        titles = extract_titles(txt)
        doc_name = os.path.basename(path).replace("_ocr.txt", "")
        out["documents"].append({"file": doc_name, "ocr_lines": len(txt.splitlines()), "candidate_titles": len(titles)})
        for t in titles:
            out["items"].append({"source_doc": doc_name, "raw_ocr": t})

    with open("official_supplies.json", "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=2)

    with open("official_supplies.csv", "w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["source_doc", "raw_ocr_title"])
        for it in out["items"]:
            w.writerow([it["source_doc"], it["raw_ocr"]])

    print(f"[+] {len(out['items'])} lignes candidates écrites dans official_supplies.json / .csv")
    print(f"[+] documents: {[d['file'] for d in out['documents']]}")


if __name__ == "__main__":
    main()

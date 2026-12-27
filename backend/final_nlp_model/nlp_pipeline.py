
import re
import joblib
import numpy as np
import pandas as pd

from pathlib import Path
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parent

tfidf = joblib.load(BASE_DIR / "tfidf_vectorizer.joblib")
skills_list = joblib.load(BASE_DIR / "skills_list.joblib")
skill_aliases = joblib.load(BASE_DIR / "skill_aliases.joblib")
stop_words = joblib.load(BASE_DIR / "stop_words.joblib")

def clean_resume(text):

    # Convert text to lowercase
    text = text.lower()

    # Remove URLs
    text = re.sub(r'https?://\S+|www\.\S+', ' ', text)

    # Remove email addresses
    text = re.sub(r'\b[\w.+-]+@[\w.-]+\.\w+\b', ' ', text)

    # Remove unnecessary special characters
    text = re.sub(r'[^\w\s+#.]', ' ', text)

    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()

    return text


def process_text(text):

    # Tokenization
    tokens = text.split()

    # Remove stop words
    filtered_tokens = [
        word for word in tokens
        if word not in stop_words
    ]

    # Convert tokens back into text
    return ' '.join(filtered_tokens)


def extract_skills(text):

    text = re.sub(r'\s+', ' ', str(text).lower())

    extracted = set()

    for skill in skills_list:

        variations = [skill] + skill_aliases.get(skill, [])

        for variation in variations:

            pattern = (
                r'(?<!\w)' +
                re.escape(variation) +
                r'(?!\w)'
            )

            if re.search(pattern, text):

                extracted.add(skill)
                break

    return extracted


def match_resumes(
    job_description,
    top_n=10,
    cosine_weight=0.6,
    skill_weight=0.4,
    *,
    uploaded_texts=None
):

    # Validate input
    if not isinstance(job_description, str):
        raise ValueError("Job description must be text.")

    if not job_description.strip():
        raise ValueError("Job description cannot be empty.")

    if not isinstance(top_n, int) or top_n < 1:
        raise ValueError("top_n must be a positive integer.")

    if (
        cosine_weight < 0
        or skill_weight < 0
        or not np.isclose(cosine_weight + skill_weight, 1)
    ):
        raise ValueError("Weights must be non-negative and sum to 1.")

    # Preprocess job description
    cleaned_job = clean_resume(job_description)
    processed_job = process_text(cleaned_job)

    # Transform job description
    job_vector = tfidf.transform([processed_job])

    # Extract job skills
    job_skills = extract_skills(job_description)

    # Check for recognizable information
    if job_vector.nnz == 0 and not job_skills:
        raise ValueError("No recognizable terms or skills found.")

    if uploaded_texts is None:
        # Preserve offline matching without loading historical data in the web app.
        offline_dir = BASE_DIR.parents[1] / "offline-data"
        resume_vectors = joblib.load(offline_dir / "resume_vectors.joblib")
        resume_metadata = joblib.load(offline_dir / "resume_metadata.joblib")
    else:
        resume_vectors = tfidf.transform([
            process_text(clean_resume(text)) for text in uploaded_texts
        ])
        resume_metadata = pd.DataFrame({
            "ID": range(len(uploaded_texts)),
            "Category": "Upload",
            "extracted_skills": [extract_skills(text) for text in uploaded_texts],
        })

    # Calculate cosine similarity
    similarity_scores = cosine_similarity(
        job_vector,
        resume_vectors
    ).flatten()

    # Create independent results DataFrame
    results = resume_metadata.copy()

    results['match_percentage'] = similarity_scores * 100

    # Identify matched skills
    results['matched_skills'] = results[
        'extracted_skills'
    ].apply(lambda skills: skills & job_skills)

    # Identify missing skills
    results['missing_skills'] = results[
        'extracted_skills'
    ].apply(lambda skills: job_skills - skills)

    # Calculate skill match and hybrid score
    if job_skills:

        results['skill_match_percentage'] = results[
            'matched_skills'
        ].apply(
            lambda skills: len(skills) / len(job_skills) * 100
        )

        if job_vector.nnz == 0:

            results['hybrid_score'] = (
                results['skill_match_percentage']
            )

        else:

            results['hybrid_score'] = (
                cosine_weight * results['match_percentage']
                + skill_weight * results['skill_match_percentage']
            )

    else:

        results['skill_match_percentage'] = np.nan

        results['hybrid_score'] = results['match_percentage']

    # Rank resumes
    results = results.sort_values(
        by='hybrid_score',
        ascending=False,
        kind='stable'
    ).reset_index(drop=True)

    results['rank'] = results.index + 1

    results.attrs["has_terms"] = bool(job_vector.nnz)
    results.attrs["job_skills"] = sorted(job_skills)

    # Return top matching resumes
    return results[
        [
            'rank',
            'ID',
            'Category',
            'match_percentage',
            'skill_match_percentage',
            'hybrid_score',
            'matched_skills',
            'missing_skills'
        ]
    ].head(top_n)



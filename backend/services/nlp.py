from __future__ import annotations

import logging
from typing import TYPE_CHECKING

import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from textblob import TextBlob

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession
    from models.comment import Comment
    from models.product import Product
    from models.gap import Gap

log = logging.getLogger(__name__)

_GENERIC_CORPUS = [
    "the software application works",
    "this product helps users",
    "the tool is useful for developers",
    "platform for building applications",
    "service integration and automation",
    "user interface and experience design",
    "data analysis and visualization",
    "cloud computing and infrastructure",
    "mobile application development",
    "web application framework",
    "database management system",
    "version control and collaboration",
    "deployment and monitoring tools",
    "security and authentication system",
    "payment processing and billing",
    "email marketing and campaigns",
    "customer relationship management",
    "project management and tracking",
    "document editing and sharing",
    "video conferencing and communication",
    "social media management platform",
    "content creation and publishing",
    "e-commerce and online shopping",
    "artificial intelligence and machine learning",
    "natural language processing tools",
    "image recognition and computer vision",
    "data pipeline and ETL processes",
    "API development and testing",
    "microservices architecture design",
    "containerization and orchestration",
    "serverless computing functions",
    "real-time data streaming",
    "search engine optimization",
    "analytics and reporting dashboard",
    "user authentication and authorization",
    "file storage and management",
    "notification and messaging system",
    "scheduling and calendar management",
    "inventory and supply chain",
    "human resources management",
    "accounting and financial reporting",
    "healthcare data management",
    "education and learning platform",
    "fitness and health tracking",
    "travel and booking system",
    "food delivery and ordering",
    "real estate and property management",
    "legal document management",
    "customer support ticketing system",
    "team collaboration workspace",
]

_STOPWORDS = {
    "the", "a", "an", "is", "it", "in", "on", "at", "to", "for", "of", "and",
    "or", "but", "with", "this", "that", "are", "was", "were", "be", "been",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "can", "not", "no", "so", "if", "as", "by",
    "from", "up", "out", "my", "our", "your", "their", "its",
}


class NLPService:
    _transformer = None

    @classmethod
    def _get_transformer(cls):
        if cls._transformer is None:
            from sentence_transformers import SentenceTransformer
            cls._transformer = SentenceTransformer("all-MiniLM-L6-v2")
        return cls._transformer

    def analyze_sentiment(self, text: str) -> float:
        if not text or not text.strip():
            return 0.0
        return TextBlob(text).sentiment.polarity

    def extract_keywords(self, text: str, n: int = 5) -> list[str]:
        if not text or not text.strip():
            return []
        docs = _GENERIC_CORPUS + [text]
        try:
            vectorizer = TfidfVectorizer(
                stop_words="english",
                max_features=500,
                ngram_range=(1, 2),
            )
            tfidf_matrix = vectorizer.fit_transform(docs)
            feature_names = vectorizer.get_feature_names_out()
            last_row = tfidf_matrix[-1].toarray()[0]
            top_indices = last_row.argsort()[-n:][::-1]
            return [feature_names[i] for i in top_indices if last_row[i] > 0.0]
        except Exception:
            words = text.lower().split()
            filtered = [w.strip(".,!?;:\"'") for w in words if w not in _STOPWORDS and len(w) > 3]
            return sorted(set(filtered), key=len, reverse=True)[:n]

    def cluster_complaints(
        self, texts: list[str], n_clusters: int = 8
    ) -> dict[int, list[str]]:
        if not texts:
            return {}
        n = min(n_clusters, len(texts))
        if n == 1:
            return {0: texts}

        transformer = self._get_transformer()
        embeddings = np.array(transformer.encode(texts))

        kmeans = KMeans(n_clusters=n, random_state=42, n_init=10)
        labels = kmeans.fit_predict(embeddings)

        result: dict[int, list[str]] = {}
        for cluster_id in range(n):
            indices = [i for i, lbl in enumerate(labels) if lbl == cluster_id]
            if not indices:
                continue
            centroid = kmeans.cluster_centers_[cluster_id]
            cluster_vecs = embeddings[indices]
            distances = np.linalg.norm(cluster_vecs - centroid, axis=1)
            sorted_pos = np.argsort(distances)
            result[cluster_id] = [texts[indices[p]] for p in sorted_pos]

        return result

    def compute_saturation_score(self, products: list, gaps: list) -> float:
        return min(100.0, (len(products) / 5) * 20 + (len(gaps) / 3) * 10)

    async def batch_analyze_comments(
        self, comments: list, session: AsyncSession
    ) -> None:
        for comment in comments:
            comment.sentiment = self.analyze_sentiment(comment.body)
            comment.keywords = self.extract_keywords(comment.body)
            session.add(comment)
        await session.flush()

from sklearn.ensemble import IsolationForest
import numpy as np

model = IsolationForest(contamination=0.05)

def detect_anomalies(vectors):
    X = np.array(vectors)
    model.fit(X)
    return model.predict(X).tolist()
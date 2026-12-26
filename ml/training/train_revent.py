from pathlib import Path
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
import joblib

base=Path(__file__).parent
features=['amount','is_new_recipient','is_active_call','is_screen_sharing','recipient_reported','amount_vs_average','recent_failed_logins']
train=pd.read_csv(base/'transactions_train.csv')
test=pd.read_csv(base/'transactions_test.csv')
model=make_pipeline(SimpleImputer(strategy='median'),RandomForestClassifier(n_estimators=200,min_samples_leaf=8,class_weight='balanced',random_state=42))
model.fit(train[features],train['is_scam'])
proba=model.predict_proba(test[features])[:,1]
pred=(proba>=.5).astype(int)
print(classification_report(test['is_scam'],pred,zero_division=0))
print('Confusion matrix:',confusion_matrix(test['is_scam'],pred))
print('Average precision:',round(average_precision_score(test['is_scam'],proba),3))
print('WARNING: scores only measure agreement with synthetic assumptions, not real fraud detection.')
joblib.dump({'model':model,'features':features},base/'research_risk_model.joblib')

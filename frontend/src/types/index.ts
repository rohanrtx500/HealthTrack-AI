export interface ConditionScore {
  condition: string;
  confidence_score: number;
  percentage: number;
  rank: number;
}

export interface PredictionResponse {
  submitted_symptoms: string[];
  predictions: ConditionScore[];
  timestamp: string;
  model_confidence_label: string;
  is_mock_data: boolean;
  disclaimer: string;
}

export interface SymptomsCatalogResponse {
  symptoms: string[];
  total: number;
}

export interface HealthStatusResponse {
  status: string;
  model_loaded: boolean;
  version: string;
}

export interface ApiError {
  detail: string;
}

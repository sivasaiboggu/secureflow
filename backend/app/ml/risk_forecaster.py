import numpy as np
import os
from typing import List, Tuple, Optional

try:
    import torch
    import torch.nn as nn
    TORCH_AVAILABLE = True
except ImportError:
    torch = None
    nn = None
    TORCH_AVAILABLE = False

class RiskLSTM(nn.Module if TORCH_AVAILABLE else object):
    """LSTM model architecture for time-series forecasting of compliance score drift"""
    def __init__(self, input_dim: int = 1, hidden_dim: int = 32, num_layers: int = 1):
        if not TORCH_AVAILABLE:
            raise RuntimeError("RiskLSTM requires torch; forecasting stays unavailable without it.")
        super().__init__()
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_dim, 1)
        
    def forward(self, x: "torch.Tensor") -> "torch.Tensor":
        out, _ = self.lstm(x)
        # Predict based on the last time step output
        prediction = self.fc(out[:, -1, :])
        return prediction

class RiskForecaster:
    """LSTM-based orchestrator predicting 30-day compliance risk scores"""
    
    def __init__(self, model_dir: str = "./models/risk"):
        self.model_dir = model_dir
        self.model_path = os.path.join(model_dir, "risk_lstm.pt")
        self.model: Optional[RiskLSTM] = None
        self.seq_length = 7
        
    def fit(self, series: np.ndarray, epochs: int = 10):
        if len(series) <= self.seq_length:
            raise ValueError(f"Risk forecasting requires at least {self.seq_length + 1} history points.")
        os.makedirs(self.model_dir, exist_ok=True)
        self.model = RiskLSTM()
        self.model.train()
        
        optimizer = torch.optim.Adam(self.model.parameters(), lr=0.01)
        criterion = nn.MSELoss()
        
        # Prepare sliding windows
        X, y = [], []
        for i in range(len(series) - self.seq_length):
            X.append(series[i:i+self.seq_length])
            y.append(series[i+self.seq_length])
            
        t_X = torch.tensor(X, dtype=torch.float32).unsqueeze(-1)
        t_y = torch.tensor(y, dtype=torch.float32).unsqueeze(-1)
        
        for epoch in range(epochs):
            optimizer.zero_grad()
            preds = self.model(t_X)
            loss = criterion(preds, t_y)
            loss.backward()
            optimizer.step()
            
        self.model.eval()
        torch.save(self.model.state_dict(), self.model_path)

    def load(self) -> bool:
        if not TORCH_AVAILABLE:
            self.model = None
            return False
        if not os.path.exists(self.model_path):
            return False
        try:
            self.model = RiskLSTM()
            self.model.load_state_dict(torch.load(self.model_path, map_location=torch.device('cpu')))
            self.model.eval()
            return True
        except Exception as e:
            print(f"Error loading risk forecaster model: {e}")
            return False

    def forecast_next_30_days(self, historical_series: List[float]) -> Optional[List[float]]:
        """Runs the LSTM iteratively to predict scores for the upcoming 30 days.

        Returns None when no locally trained model exists or when real history
        is shorter than the model window. No synthetic curve or padded perfect
        scores are produced in place of a projection.
        """
        if len(historical_series) < self.seq_length:
            return None
        if not self.model:
            if not self.load():
                return None

        self.model.eval()
        predictions = []
        current_seq = list(historical_series[-self.seq_length:])
        
        for _ in range(30):
            t_input = torch.tensor([current_seq], dtype=torch.float32).unsqueeze(-1)
            with torch.no_grad():
                pred_val = float(self.model(t_input).item())
            pred_val = max(0.0, min(pred_val, 100.0))
            predictions.append(round(pred_val, 2))
            current_seq.append(pred_val)
            current_seq.pop(0)
            
        return predictions
risk_forecaster = RiskForecaster()

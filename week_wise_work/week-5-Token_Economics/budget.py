"""Estimate token usage, cost, and capacity for an AI feature."""

from dataclasses import dataclass
import os

from dotenv import load_dotenv


@dataclass
class FeatureBudget:
    requests_per_day: float
    avg_input_tokens: float
    avg_output_tokens: float
    peak_requests_per_minute: float
    input_price_per_million: float
    output_price_per_million: float
    rpm_limit: float
    tpm_limit: float
    monthly_budget_usd: float
    daily_budget_usd: float
    safety_margin_percent: float

    @classmethod
    def from_env(cls):
        load_dotenv()
        fields = {
            "requests_per_day": "REQUESTS_PER_DAY",
            "avg_input_tokens": "AVG_INPUT_TOKENS",
            "avg_output_tokens": "AVG_OUTPUT_TOKENS",
            "peak_requests_per_minute": "PEAK_REQUESTS_PER_MINUTE",
            "input_price_per_million": "INPUT_PRICE_PER_MILLION",
            "output_price_per_million": "OUTPUT_PRICE_PER_MILLION",
            "rpm_limit": "RPM_LIMIT",
            "tpm_limit": "TPM_LIMIT",
            "monthly_budget_usd": "MONTHLY_BUDGET_USD",
            "daily_budget_usd": "DAILY_BUDGET_USD",
            "safety_margin_percent": "SAFETY_MARGIN_PERCENT",
        }
        values = {}
        for attribute, env_name in fields.items():
            value = os.getenv(env_name)
            if value is None:
                raise ValueError(f"Missing required environment variable: {env_name}")
            try:
                values[attribute] = float(value)
            except ValueError as error:
                raise ValueError(f"{env_name} must be a number; got {value!r}") from error
        return cls(**values)

    def calculate(self):
        input_tokens_day = self.requests_per_day * self.avg_input_tokens
        output_tokens_day = self.requests_per_day * self.avg_output_tokens
        total_tokens_day = input_tokens_day + output_tokens_day
        daily_cost_usd = (
            input_tokens_day / 1_000_000 * self.input_price_per_million
            + output_tokens_day / 1_000_000 * self.output_price_per_million
        )
        monthly_cost_usd = daily_cost_usd * 30
        margin = 1 + self.safety_margin_percent / 100
        peak_rpm_with_margin = self.peak_requests_per_minute * margin
        peak_tpm_with_margin = (
            self.peak_requests_per_minute
            * (self.avg_input_tokens + self.avg_output_tokens)
            * margin
        )
        return {
            "input_tokens_day": input_tokens_day,
            "output_tokens_day": output_tokens_day,
            "total_tokens_day": total_tokens_day,
            "daily_cost_usd": daily_cost_usd,
            "monthly_cost_usd": monthly_cost_usd,
            "peak_rpm_with_margin": peak_rpm_with_margin,
            "peak_tpm_with_margin": peak_tpm_with_margin,
            "rpm_ok": peak_rpm_with_margin <= self.rpm_limit,
            "tpm_ok": peak_tpm_with_margin <= self.tpm_limit,
            "daily_budget_ok": daily_cost_usd <= self.daily_budget_usd,
            "monthly_budget_ok": monthly_cost_usd <= self.monthly_budget_usd,
        }


def main():
    budget = FeatureBudget.from_env()
    result = budget.calculate()

    print("TOKEN ECONOMICS REPORT")
    print("-" * 35)
    print(f"Input tokens/day:  {result['input_tokens_day']:,.0f}")
    print(f"Output tokens/day: {result['output_tokens_day']:,.0f}")
    print(f"Total tokens/day:  {result['total_tokens_day']:,.0f}")
    print(f"Estimated daily cost:   ${result['daily_cost_usd']:.4f}")
    print(f"Estimated monthly cost: ${result['monthly_cost_usd']:.2f}")
    print(f"Peak RPM with margin: {result['peak_rpm_with_margin']:.1f}")
    print(f"Peak TPM with margin: {result['peak_tpm_with_margin']:.0f}")

    checks = {
        "RPM capacity": result["rpm_ok"],
        "TPM capacity": result["tpm_ok"],
        "Daily budget": result["daily_budget_ok"],
        "Monthly budget": result["monthly_budget_ok"],
    }
    print("\nCHECKS")
    for name, passed in checks.items():
        print(f"{name}: {'PASS' if passed else 'REVIEW'}")

    if all(checks.values()):
        print("\nRecommendation: WITHIN configured planning limits.")
    else:
        print("\nRecommendation: REVISE assumptions, limits, or design before build.")


if __name__ == "__main__":
    main()

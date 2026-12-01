def main():
    budget = FeatureBudget.from_env()
    result = budget.calculate()

    print("\nTOKEN ECONOMICS REPORT")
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
        "Monthly budget": result["monthly_budget_ok"]
    }
    print("\nCHECKS")
    for name, passed in checks.items():
        print(f"{name}: {'PASS' if passed else 'REVIEW'}")

    if all(checks.values()):
        print("\nRecommendation: WITHIN configured planning limits.")
    else:
        print("\nRecommendation: REVISE assumptions, limits, or design before build.")
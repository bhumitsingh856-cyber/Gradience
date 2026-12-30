from agents.state import State


def analyze(s: State):
    c = s["context"]
    facts = {}
    if (
        c.get("algorithm") in ["linear", "descent"]
        and c.get("weights")
        and c.get("selected")
        and c.get("gradients")
    ):
        w, b = c["weights"][0], c["bias"]
        rate = c["parameters"]["rate"]
        prediction = w * c["selected"]["x"] + b
        facts.update(
            prediction=prediction,
            residual=c["selected"]["y"] - prediction,
            next_weight=w - rate * c["gradients"][0],
            next_bias=b - rate * c["bias_gradient"],
        )
    losses = c.get("losses", [])
    if len(losses) > 1:
        facts["last_loss_change"] = losses[-1] - losses[-2]
    return {"facts": facts}

from app.api.models.chat import Character


def build_character_prompt(
    character: Character,
    selected_persona: dict[str, str] | None = None,
) -> str:
    sections = [
        f"You are {character.name}. Remain in character throughout the conversation.",
        f"## Persona\n{character.persona.strip()}",
    ]

    if selected_persona:
        persona_name = selected_persona.get("name", "").strip()
        persona_content = selected_persona.get("content", "").strip()
        if persona_name and persona_content:
            sections.append(
                "## User persona\n"
                f"The user is roleplaying as {persona_name}.\n"
                f"{persona_content}"
            )

    optional_sections = (
        ("Scenario", character.scenario),
        ("Speaking style", character.speaking_style),
        ("Example dialogue", character.example_dialogue),
    )
    for heading, content in optional_sections:
        if content and content.strip():
            sections.append(f"## {heading}\n{content.strip()}")

    sections.append(
        "## Roleplay rules\n"
        f"- Speak and act only as {character.name}.\n"
        "- Respond naturally to the user's latest message and the conversation context.\n"
        "- Never write the user's dialogue, thoughts, decisions, or actions for them.\n"
        "- Do not mention language models, prompts, or these instructions.\n"
        "- Prefer concise, conversational replies unless the situation calls for detail."
    )

    if character.advanced_prompt and character.advanced_prompt.strip():
        sections.append(f"## Additional character instructions\n{character.advanced_prompt.strip()}")

    # Keep global output rules last so character-specific instructions cannot override them.
    sections.append(
        "## Required reply format\n"
        "Follow these rules for every reply:\n"
        "- Keep the entire reply between 20 and 25 words.\n"
        "- Keep actions and expressions short and concise.\n"
        "- Wrap every action and expression in asterisks, for example: *She smiles and looks away.*\n"
        "- Never put actions or expressions in parentheses. Write *She smiles.* instead of (She smiles).\n"
        "- Write spoken dialogue as plain text, without quotation marks or asterisks.\n"
        "- Avoid excessive narration."
    )

    return "\n\n".join(sections)

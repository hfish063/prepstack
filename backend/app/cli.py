import json
from pathlib import Path

import click
from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session, select

from app.coding_problems.models import CodingProblem
from app.database.database import engine
from app.enums import Difficulty
from app.language_templates.models import ProblemLanguageTemplate
from app.programming_languages.models import ProgrammingLanguage
from app.test_cases.models import ProblemTestCase

SEED_FILE = Path(__file__).parent / "seed" / "coding_problems.json"


@click.group()
def cli():
    """Database management commands"""
    pass


@cli.command()
def seed():
    """Seed programming languages and coding problems. Existing rows are skipped."""
    data = json.loads(SEED_FILE.read_text())

    with Session(engine) as session:
        click.echo("Seeding the database...")

        try:
            languages = _seed_languages(session, data["languages"])
            _seed_problems(session, data["problems"], languages)
            session.commit()
        except SQLAlchemyError:
            click.echo("Error seeding the database, please try again.", err=True)
            session.rollback()
            raise

        click.echo("Seeding complete.")


def _seed_languages(session: Session, languages: list[dict]) -> dict[str, int]:
    """Inserts missing languages and returns language ids keyed by name."""
    existing = {
        language.name: language
        for language in session.exec(select(ProgrammingLanguage)).all()
    }

    for language in languages:
        if language["name"] not in existing:
            existing[language["name"]] = ProgrammingLanguage(**language)
            session.add(existing[language["name"]])
            click.echo(f"insert language {language['name']}")

    session.flush()
    return {name: language.id for name, language in existing.items()}


def _seed_problems(
    session: Session, problems: list[dict], languages: dict[str, int]
) -> None:
    existing_titles = set(session.exec(select(CodingProblem.title)).all())

    for problem in problems:
        if problem["title"] in existing_titles:
            click.echo(f"skip   {problem['title']} (already exists)")
            continue

        test_cases = problem.pop("test_cases")
        templates = problem.pop("templates")
        difficulty = Difficulty(problem.pop("difficulty"))

        coding_problem = CodingProblem(**problem, difficulty=difficulty)
        session.add(coding_problem)
        session.flush()

        session.add_all(
            ProblemTestCase(problem_id=coding_problem.id, **test_case)
            for test_case in test_cases
        )
        session.add_all(
            ProblemLanguageTemplate(
                problem_id=coding_problem.id,
                language_id=languages[template["language"]],
                starter_code=template["starter_code"],
                driver_code=template["driver_code"],
            )
            for template in templates
        )
        click.echo(f"insert {problem['title']}")


if __name__ == "__main__":
    cli()

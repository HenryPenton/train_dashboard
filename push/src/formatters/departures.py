from src.models.models import RailDeparture


def format_departures_markdown(
    departures: list[RailDeparture], from_station_name, to_station_name
):
    if not departures:
        return "No departures found."

    lines = [
        f"# 🚆 Upcoming Departures from {from_station_name} to {to_station_name}",
        "",
    ]
    for dep in departures[:10]:
        status = dep.status.lower()
        journey = f"**{dep.origin}** -> **{dep.destination}**"

        if status == "cancelled":
            lines.append(f"⚫ {journey} is **{dep.status}**\n")
            continue

        if status == "late":
            minsmin = "mins" if dep.delay != 1 else "min"
            emoji, formatted_status = "🔴", f"**{dep.status} ({dep.delay} {minsmin})**"
        else:
            emoji, formatted_status = "🟢", f"**{dep.status}**"

        lines.append(
            f"{emoji} {journey} is {formatted_status} "
            f"and departs from platform **{dep.platform}** at **{dep.actual}**\n"
        )
    return "\n".join(lines)

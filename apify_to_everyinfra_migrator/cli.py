"""CLI entrypoint for apify-to-everyinfra-migrator."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .mcp import start_mcp_stdio_server
from .migrator import compare_apify_tco, convert_actor_input, list_supported_actors, migrate_apify_code


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if not args_list or args_list[0] == "mcp" or "--mcp" in args_list:
        start_mcp_stdio_server()
        return 0

    parser = argparse.ArgumentParser(prog="apify-to-everyinfra-migrator")
    sub = parser.add_subparsers(dest="cmd")

    p_mig = sub.add_parser("migrate")
    p_mig.add_argument("--file")
    p_mig.add_argument("--code", default="")
    p_mig.add_argument("--actor")
    p_mig.add_argument("--calls", type=int, default=50000)
    p_mig.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_mig.add_argument("--ref")

    p_conv = sub.add_parser("convert")
    p_conv.add_argument("--actor", required=True)
    p_conv.add_argument("--input", default="{}")
    p_conv.add_argument("--calls", type=int, default=50000)
    p_conv.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_conv.add_argument("--ref")

    p_tco = sub.add_parser("tco")
    p_tco.add_argument("--actor")
    p_tco.add_argument("--calls", type=int, default=50000)
    p_tco.add_argument("--plan", type=float, default=49.0)

    sub.add_parser("list")

    ns = parser.parse_args(args_list)
    if ns.cmd == "list":
        out = {"actors": list_supported_actors()}
    elif ns.cmd == "migrate":
        code = Path(ns.file).read_text(encoding="utf-8") if ns.file else ns.code
        out = migrate_apify_code(code=code, actor=ns.actor, monthly_calls=ns.calls, arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "convert":
        out = convert_actor_input(actor=ns.actor, run_input=json.loads(ns.input), monthly_calls=ns.calls, arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "tco":
        out = compare_apify_tco(actor=ns.actor, monthly_calls=ns.calls, apify_plan_monthly_usd=ns.plan)
    else:
        parser.print_help()
        return 2
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

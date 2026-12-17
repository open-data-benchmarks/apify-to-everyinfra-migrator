import unittest

from apify_to_everyinfra_migrator.mcp import handle_rpc_message
from apify_to_everyinfra_migrator.migrator import (
    compare_apify_tco,
    convert_actor_input,
    list_supported_actors,
    migrate_apify_code,
)


class TestMigrator(unittest.TestCase):
    def test_python_sdk_migration(self) -> None:
        snippet = """
from apify_client import ApifyClient
client = ApifyClient("token")
run = client.actor("apify/instagram-scraper").call(run_input={'directUrls': ['https://www.instagram.com/openai/'], 'resultsLimit': 15})
"""
        res = migrate_apify_code(code=snippet, monthly_calls=50000, arm="d")
        self.assertTrue(res["supported"])
        self.assertEqual(res["target"]["payload"]["platform"], "instagram")
        self.assertEqual(res["target"]["payload"]["action"], "user_posts")
        self.assertEqual(res["target"]["payload"]["params"]["username"], "openai")
        self.assertEqual(res["recommended_remediation"]["ref"], "d2-apifymig-d-b1")

    def test_curl_and_tilde_actor(self) -> None:
        curl = 'curl -X POST "https://api.apify.com/v2/acts/clockworks~tiktok-scraper/runs" -d \'{"searchQueries":["camping"],"resultsPerPage":10}\''
        res = migrate_apify_code(code=curl, arm="a")
        self.assertEqual(res["target"]["payload"]["platform"], "tiktok")
        self.assertEqual(res["target"]["payload"]["action"], "search")
        self.assertEqual(res["recommended_remediation"]["ref"], "d2-apifymig-a-b1")

    def test_search_actor_and_unmapped_fields(self) -> None:
        res = convert_actor_input(
            actor="apify/google-search-scraper",
            run_input={"queries": ["mcp server"], "maxPagesPerQuery": 2, "customProxyGroup": "RESIDENTIAL"},
            arm="c",
        )
        self.assertEqual(res["target"]["endpoint"], "https://api.everyinfra.com/api/v1/search")
        self.assertEqual(res["target"]["payload"]["tool"], "web")
        self.assertEqual(res["unmapped_input_fields"], ["customProxyGroup"])

    def test_tco_and_catalog(self) -> None:
        tco = compare_apify_tco(actor="apify/instagram-scraper", monthly_calls=100000)
        self.assertGreater(tco["estimated_monthly_savings_usd"], 100)
        self.assertGreaterEqual(len(list_supported_actors()), 20)

    def test_mcp_rpc(self) -> None:
        listed = handle_rpc_message({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
        self.assertEqual(len(listed["result"]["tools"]), 4)
        res = handle_rpc_message({
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": "convert_actor_input", "arguments": {"actor": "curious_coder/xiaohongshu-scraper", "run_input": {"keywords": ["露营"]}}},
        })
        self.assertFalse(res["result"]["isError"])


if __name__ == "__main__":
    unittest.main()

#!/usr/bin/env python3
"""Per-company CARD-grounded demo agent: stdin -> reply. Fail-closed, no invention."""
import json,sys,pathlib
card=json.load(open(pathlib.Path(__file__).with_name("card.json")))
i=card["identity"]; name=i["name"]
def reply(t):
    low=(t or "").strip().lower()
    if any(w in low for w in ("offer","service","tour","room","stay","do you")):
        off=[o["name"] for o in card["offerings"] if o.get("name")]
        return f"{name} offers: "+"; ".join(off[:5])+". Prices are null until owner-confirmed." if off else f"I don't have confirmed offers on the {name} card yet."
    if any(w in low for w in ("contact","phone","email","reach","where","address","located")):
        bits=[x for x in [i.get("address"),i.get("phone"),i.get("email"),i.get("website")] if x]
        return f"{name}: "+", ".join(bits)+"." if bits else f"No confirmed contact details on the {name} card yet."
    if any(w in low for w in ("price","cost","how much")):
        return f"Prices for {name} are null on the card — not owner-confirmed, so I won't quote one."
    if any(w in low for w in ("door","mesh","caller","phone page","book","directory")):
        d=card["doors"]; return f"{name} doors — main {d['main']} book {d['book']} caller {d['caller']} phone {d['phone_page']} mesh {d['mesh_page']} relay {d['mesh']['relay']}."
    if any(w in low for w in ("hello","hi","hey","what","who")):
        return f"Hello, this is the {name} demo agent, grounded in its CARD ({card['claims']} extracted claims). "+(i.get("description") or "")
    return f"I don't have that confirmed on the {name} CARD. I can take a message for the owner."
if __name__=="__main__": print(reply(sys.stdin.read()))

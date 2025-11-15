import json
import unicodedata
import os

# 🔹 Đọc ánh xạ tên hiển thị tiếng Việt
INGREDIENT_NAMES_PATH = os.path.join(os.path.dirname(__file__), "ingredient_names.json")
if os.path.exists(INGREDIENT_NAMES_PATH):
    with open(INGREDIENT_NAMES_PATH, "r", encoding="utf-8") as f:
        INGREDIENT_NAMES = json.load(f)
else:
    INGREDIENT_NAMES = {}

def simplify(text):
    """Chuẩn hóa tiếng Việt: bỏ dấu, chuyển chữ thường, thay khoảng trắng = '_'"""
    text = text.lower().strip()
    text = unicodedata.normalize('NFD', text)
    text = ''.join(ch for ch in text if unicodedata.category(ch) != 'Mn')  # bỏ dấu
    text = text.replace(' ', '_')
    return text


class KnowledgeBase:
    def __init__(self, rules_path, synonyms_path):
        # nạp luật và bảng từ đồng nghĩa
        with open(rules_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            # nếu rules.json có key 'rules' thì lấy trong đó
            self.rules = data['rules'] if isinstance(data, dict) and 'rules' in data else data

        with open(synonyms_path, 'r', encoding='utf-8') as f:
            self.synonyms = json.load(f)

    # ------------------------------
    # Chuẩn hóa nguyên liệu
    # ------------------------------
    def normalize_ingredients(self, raw_list):
        normalized = []

        for item in raw_list:
            key = simplify(item)

            if key in self.synonyms:
                mapped = self.synonyms[key]

                # Nếu synonyms[key] là list → thêm từng phần tử
                if isinstance(mapped, list):
                    normalized.extend(mapped)
                # Nếu là string → thêm trực tiếp
                elif isinstance(mapped, str):
                    normalized.append(mapped)
            else:
                normalized.append(key)

        # Loại trùng lặp để tránh lặp nguyên liệu
        return list(set(normalized))


    # ------------------------------
    # Suy diễn tiến (forward chaining)
    # ------------------------------
    def forward_chain(self, facts):
        facts = set(self.normalize_ingredients(facts))
        derived = []
        applied = True
        current = set(facts)

        while applied:
            applied = False
            for r in self.rules:
                # nếu rule có key khác hoặc rỗng thì bỏ qua
                if "if" not in r or "then" not in r:
                    continue
                conds = set(r["if"])
                if conds.issubset(current) and r["then"] not in current:
                    current.add(r["then"])
                    applied = True
                    derived.append({
                        "dish": r["then"],
                        "recipe": r.get("recipe", "Chưa có công thức cụ thể."),
                        "ingredients": list(conds),  # ✅ thêm nguyên liệu
                        "video": r.get("video", None)  # ✅ thêm video hướng dẫn nếu có
                    })
        return derived


    # ------------------------------
    # Suy diễn lùi (backward chaining)
    # ------------------------------
    def backward_chain(self, facts, goal):
        facts = set(self.normalize_ingredients(facts))
        visited = set()

        def prove(g):
            if g in facts:
                return True, [f"fact: {g}"]
            if g in visited:
                return False, []
            visited.add(g)

            candidates = [r for r in self.rules if r['then'] == g]
            for r in candidates:
                subproof = []
                all_ok = True
                for cond in r['if']:
                    ok, p = prove(cond)
                    if not ok:
                        all_ok = False
                        break
                    subproof += p
                if all_ok:
                    return True, [f"rule => {g}"] + subproof
            return False, []

        return prove(goal)

    # ------------------------------
    # Gợi ý gần đúng (partial match)
    # ------------------------------
    def partial_match(self, facts, top_k=None):
        facts = set(self.normalize_ingredients(facts))
        results = []
        for r in self.rules:
            required = set(r['if'])
            inter = len(required & set(facts))
            if inter > 0:
                uni = len(required | set(facts))
                jaccard = inter / uni if uni > 0 else 0
                missing = list(required - set(facts))
                results.append({
                    'dish': r['then'],
                    'score': round(jaccard, 3),
                    'match_count': inter,
                    'required_count': len(required),
                    'missing': [readable_ingredient(m) for m in missing]
                })

        sorted_results = sorted(results, key=lambda x: (-x['match_count'], -x['score']))
        return sorted_results[:top_k] if top_k else sorted_results


def infer_backward(goal, rules):
    """
    Thực hiện suy diễn lùi (backward chaining)
    goal: tên món cần suy diễn (chuỗi)
    rules: danh sách luật từ rules.json
    """
    goal = goal.strip().lower()
    results = []

    for rule in rules:
        dish_name = rule["then"].lower()
        if goal in dish_name:
            results.append({
                "dish": rule["then"],
                "ingredients": rule["if"],
                "recipe": rule.get("recipe", "Không có công thức"),
                "video": rule.get("video", None)
            })

    return results

def readable_ingredient(code):
    """Chuyển mã như 'co_sa' -> 'sả'"""
    return INGREDIENT_NAMES.get(code, code)

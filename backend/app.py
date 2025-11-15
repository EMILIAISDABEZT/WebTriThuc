from flask import Flask, request, jsonify
from inference import KnowledgeBase
import json
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
# Load rules and synonyms
with open('rules.json', 'r', encoding='utf-8') as f:
    rules = json.load(f)['rules']
with open('synonyms.json', 'r', encoding='utf-8') as f:
    synonyms = json.load(f)

# ✅ Tạo knowledge base (truyền cả 2 đường dẫn)
kb = KnowledgeBase("rules.json", "synonyms.json")

@app.route("/api/suggest", methods=["POST"])
def suggest():
    data = request.get_json()
    facts_raw = data.get("ingredients", [])
    facts = kb.normalize_ingredients(facts_raw)
    forward = kb.forward_chain(facts)
    partial = kb.partial_match(facts)
    return jsonify({"forward": forward, "partial": partial})


from inference import KnowledgeBase, infer_backward  # thêm hàm mới

@app.route("/api/backward", methods=["POST"])
def backward():
    data = request.get_json()
    goal = data.get("goal", "").strip()

    with open('rules.json', "r", encoding="utf-8") as f:
        rules = json.load(f)["rules"]

    if not goal:
        return jsonify({"error": "Vui lòng nhập tên món cần suy diễn."}), 400

    results = infer_backward(goal, rules)
    if not results:
        return jsonify({"message": "Không tìm thấy món nào phù hợp."}), 404

    return jsonify(results)


@app.route('/api/check', methods=['POST'])
def check():
    data = request.json or {}
    facts = normalize_ingredients(data.get('ingredients', []), synonyms)
    target = data.get('target')
    can_make, proof = kb.backward_chain(facts, target)
    return jsonify({'can_make': can_make, 'proof': proof})

# ✅ API để lấy toàn bộ luật từ file rules.json
@app.route("/api/rules", methods=["GET"])
def get_rules():
    try:
        with open('rules.json', "r", encoding="utf-8") as f:
            data = json.load(f)
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ API để cập nhật toàn bộ luật vào file rules.json
@app.route("/api/rules", methods=["POST"])
def update_rules():
    try:
        data = request.get_json()
        new_rules = data.get("rules", [])
        
        # Lưu vào file
        with open('rules.json', "w", encoding="utf-8") as f:
            json.dump({"rules": new_rules}, f, ensure_ascii=False, indent=4)
        
        return jsonify({"message": "✅ Cập nhật thành công!", "status": "success"})
    except Exception as e:
        return jsonify({"message": f"❌ Lỗi: {str(e)}", "status": "error"}), 500

if __name__ == '__main__':
    app.run(debug=True)
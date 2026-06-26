import os
import json
import psycopg2
import io
import re
from psycopg2.extras import RealDictCursor
from flask import Flask, request, jsonify, make_response, send_file
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

app = Flask(__name__)

# Helper to build database connection matching exact user request parameters
def get_db_connection():
    return psycopg2.connect(
        dbname="hawc_local_test",
        user="dakshjoshi",
        host="localhost",
        port="5432"
    )

def create_database_if_not_exists():
    try:
        # Connect to default postgres database to check and create hawc_local_test and hawc_manual_extraction
        conn = psycopg2.connect(dbname="postgres", user="dakshjoshi", host="localhost", port="5432")
        conn.autocommit = True
        cur = conn.cursor()
        
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'hawc_local_test'")
        exists = cur.fetchone()
        if not exists:
            cur.execute("CREATE DATABASE hawc_local_test")
            print("Database 'hawc_local_test' created successfully.")
            
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'hawc_manual_extraction'")
        exists_me = cur.fetchone()
        if not exists_me:
            cur.execute("CREATE DATABASE hawc_manual_extraction")
            print("Database 'hawc_manual_extraction' created successfully.")
            
        cur.close()
        conn.close()
    except Exception as e:
        print("Database creation check skipped or failed:", e)

def init_db():
    create_database_if_not_exists()
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        # Create generated_questions table as specified
        cur.execute("""
            CREATE TABLE IF NOT EXISTS generated_questions (
                id SERIAL PRIMARY KEY,
                document_id VARCHAR(100),
                question_text TEXT,
                options JSONB,
                correct_answer TEXT,
                medium VARCHAR(100),
                class VARCHAR(100),
                subject VARCHAR(100),
                sub_subject VARCHAR(100),
                unit_name VARCHAR(100),
                chapter_name VARCHAR(100),
                stream_selection VARCHAR(100),
                topic_selection VARCHAR(255),
                difficulty VARCHAR(100),
                is_approved BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)
        # Schema migration: Add is_approved and explanation columns if they don't already exist
        cur.execute("ALTER TABLE generated_questions ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT FALSE;")
        cur.execute("ALTER TABLE generated_questions ADD COLUMN IF NOT EXISTS explanation TEXT;")
        conn.commit()
        cur.close()
        conn.close()
        print("Database initialized successfully with generated_questions table.")
    except Exception as e:
        print("Failed to initialize database tables for hawc_local_test:", e)

    try:
        conn = psycopg2.connect(
            dbname="hawc_manual_extraction",
            user="dakshjoshi",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS manual_extraction_questions (
                id SERIAL PRIMARY KEY,
                question_type VARCHAR(100),
                question_image TEXT,
                option_a_image TEXT,
                option_b_image TEXT,
                option_c_image TEXT,
                option_d_image TEXT,
                correct_option VARCHAR(100),
                true_false_answer VARCHAR(100),
                answer_text TEXT,
                answer_image TEXT,
                explanation_text TEXT,
                explanation_image TEXT,
                assertion_image TEXT,
                reason_image TEXT,
                ar_options JSONB,
                ar_correct_option VARCHAR(100),
                medium VARCHAR(100),
                class VARCHAR(100),
                subject VARCHAR(100),
                sub_subject VARCHAR(100),
                unit_name VARCHAR(100),
                chapter_name VARCHAR(100),
                stream_selection VARCHAR(100),
                topic_selection VARCHAR(255),
                difficulty VARCHAR(100),
                cognitive_level VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)
        # Schema migration: Add missing fields if they don't exist
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS question_text_typed TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS option_a_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS option_b_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS option_c_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS option_d_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS assertion_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS reason_text TEXT;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS correct_options_multi JSONB;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS match_left_items JSONB;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS match_right_items JSONB;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS match_correct_pairs JSONB;")
        cur.execute("ALTER TABLE manual_extraction_questions ADD COLUMN IF NOT EXISTS stream_selection_multi JSONB;")
        conn.commit()
        cur.close()
        conn.close()
        print("Database initialized successfully with manual_extraction_questions table and columns.")
    except Exception as e:
        print("Failed to initialize database tables for hawc_manual_extraction:", e)

def _build_cors_preflight_response():
    response = make_response()
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "*")
    response.headers.add("Access-Control-Allow-Methods", "*")
    return response

def _corsify_actual_response(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    return response

@app.route('/api/vault-questions', methods=['GET', 'OPTIONS'])
def vault_questions():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
    
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("""
            SELECT id, document_id, question_text, options, correct_answer, 
                   medium, class, subject, sub_subject, unit_name, chapter_name, 
                   stream_selection, topic_selection, difficulty, is_approved, explanation 
            FROM generated_questions 
            ORDER BY id DESC;
        """)
        rows = cur.fetchall()
        cur.close()
        conn.close()
        
        # Convert objects to standard lists for json response
        records = []
        for row in rows:
            record = {
                "id": row["id"],
                "document_id": row["document_id"],
                "question_text": row["question_text"],
                "options": row["options"],
                "correct_answer": row["correct_answer"],
                "medium": row["medium"],
                "class": row["class"],
                "class_name": row["class"],  # Support compatibility for class_name mapping
                "subject": row["subject"],
                "sub_subject": row["sub_subject"],
                "unit_name": row["unit_name"],
                "chapter_name": row["chapter_name"],
                "stream_selection": row["stream_selection"],
                "topic_selection": row["topic_selection"],
                "difficulty": row["difficulty"],
                "is_approved": row["is_approved"],
                "explanation": row.get("explanation") or ""
            }
            records.append(record)
            
        response = jsonify(records)
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL BACKEND VAULT ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/save-reviewed-question', methods=['POST', 'OPTIONS'])
def save_reviewed_question():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        data = request.json
        if not data:
            return _corsify_actual_response(jsonify({"error": "No data provided"})), 400
            
        document_id = data.get("document_id")
        question_text = data.get("question_text")
        options = data.get("options")  # Expected to be array or json stringified array
        correct_answer = data.get("correct_answer")
        medium = data.get("medium")
        class_val = data.get("class")
        subject = data.get("subject")
        sub_subject = data.get("sub_subject")
        unit_name = data.get("unit_name")
        chapter_name = data.get("chapter_name")
        stream_selection = data.get("stream_selection")
        topic_selection = data.get("topic_selection")
        difficulty = data.get("difficulty")
        explanation = data.get("explanation") or ""
        
        # If options is passed as string, verify if we need to load it or keep it as JSONB
        # PostgreSQL JSONB likes lists or dicts. Let's make sure it is parsed if it's a string.
        options_json = None
        if options:
            if isinstance(options, str):
                try:
                    options_json = json.loads(options)
                except Exception:
                    options_json = [options]
            else:
                options_json = options
        else:
            options_json = []

        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO generated_questions (
                document_id, question_text, options, correct_answer,
                medium, class, subject, sub_subject, unit_name, chapter_name,
                stream_selection, topic_selection, difficulty, explanation
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id;
        """, (
            document_id, question_text, json.dumps(options_json), correct_answer,
            medium, class_val, subject, sub_subject, unit_name, chapter_name,
            stream_selection, topic_selection, difficulty, explanation
        ))
        generated_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        
        response = jsonify({"status": "success", "question_id": generated_id})
        return _corsify_actual_response(response)
    except Exception as e:
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/manual-extraction/save', methods=['POST', 'OPTIONS'])
def save_manual_extraction_question():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        data = request.json
        if not data:
            return _corsify_actual_response(jsonify({"error": "No data provided"})), 400
            
        question_type = data.get("question_type")
        question_image = data.get("question_image")
        option_a_image = data.get("option_a_image")
        option_b_image = data.get("option_b_image")
        option_c_image = data.get("option_c_image")
        option_d_image = data.get("option_d_image")
        correct_option = data.get("correct_option")
        true_false_answer = data.get("true_false_answer")
        answer_text = data.get("answer_text")
        answer_image = data.get("answer_image")
        explanation_text = data.get("explanation_text")
        explanation_image = data.get("explanation_image")
        assertion_image = data.get("assertion_image")
        reason_image = data.get("reason_image")
        
        ar_options = data.get("ar_options")
        ar_correct_option = data.get("ar_correct_option")
        
        medium = data.get("medium")
        class_val = data.get("class")
        subject = data.get("subject")
        sub_subject = data.get("sub_subject")
        unit_name = data.get("unit_name")
        chapter_name = data.get("chapter_name")
        stream_selection = data.get("stream_selection")
        topic_selection = data.get("topic_selection")
        difficulty = data.get("difficulty")
        cognitive_level = data.get("cognitive_level")

        # New fields
        question_text_typed = data.get("question_text_typed")
        option_a_text = data.get("option_a_text")
        option_b_text = data.get("option_b_text")
        option_c_text = data.get("option_c_text")
        option_d_text = data.get("option_d_text")
        assertion_text = data.get("assertion_text")
        reason_text = data.get("reason_text")
        
        correct_options_multi = data.get("correct_options_multi")
        match_left_items = data.get("match_left_items")
        match_right_items = data.get("match_right_items")
        match_correct_pairs = data.get("match_correct_pairs")
        stream_selection_multi = data.get("stream_selection_multi")
        
        ar_options_json = None
        if ar_options:
            if isinstance(ar_options, str):
                try:
                    ar_options_json = json.loads(ar_options)
                except Exception:
                    ar_options_json = [ar_options]
            else:
                ar_options_json = ar_options

        def to_jsonb(val):
            if val is None:
                return None
            if isinstance(val, str):
                try:
                    return json.loads(val)
                except Exception:
                    return val
            return val

        correct_options_multi_json = to_jsonb(correct_options_multi)
        match_left_items_json = to_jsonb(match_left_items)
        match_right_items_json = to_jsonb(match_right_items)
        match_correct_pairs_json = to_jsonb(match_correct_pairs)
        stream_selection_multi_json = to_jsonb(stream_selection_multi)

        correct_options_multi_str = json.dumps(correct_options_multi_json) if correct_options_multi_json is not None else None
        match_left_items_str = json.dumps(match_left_items_json) if match_left_items_json is not None else None
        match_right_items_str = json.dumps(match_right_items_json) if match_right_items_json is not None else None
        match_correct_pairs_str = json.dumps(match_correct_pairs_json) if match_correct_pairs_json is not None else None
        stream_selection_multi_str = json.dumps(stream_selection_multi_json) if stream_selection_multi_json is not None else None
        
        conn = psycopg2.connect(
            dbname="hawc_manual_extraction",
            user="dakshjoshi",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO manual_extraction_questions (
                question_type, question_image, option_a_image, option_b_image, option_c_image, option_d_image,
                correct_option, true_false_answer, answer_text, answer_image, explanation_text, explanation_image,
                assertion_image, reason_image, ar_options, ar_correct_option,
                medium, class, subject, sub_subject, unit_name, chapter_name,
                stream_selection, topic_selection, difficulty, cognitive_level,
                question_text_typed, option_a_text, option_b_text, option_c_text, option_d_text,
                assertion_text, reason_text, correct_options_multi, match_left_items,
                match_right_items, match_correct_pairs, stream_selection_multi
            ) VALUES (
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s
            ) RETURNING id;
        """, (
            question_type, question_image, option_a_image, option_b_image, option_c_image, option_d_image,
            correct_option, true_false_answer, answer_text, answer_image, explanation_text, explanation_image,
            assertion_image, reason_image, json.dumps(ar_options_json) if ar_options_json is not None else None, ar_correct_option,
            medium, class_val, subject, sub_subject, unit_name, chapter_name,
            stream_selection, topic_selection, difficulty, cognitive_level,
            question_text_typed, option_a_text, option_b_text, option_c_text, option_d_text,
            assertion_text, reason_text, correct_options_multi_str, match_left_items_str,
            match_right_items_str, match_correct_pairs_str, stream_selection_multi_str
        ))
        
        inserted_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        
        response = jsonify({"status": "success", "question_id": inserted_id})
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL MANUAL EXTRACTION SAVE ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/manual-extraction/records', methods=['GET', 'OPTIONS'])
def list_manual_extraction_records():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        limit = int(request.args.get('limit', 50))
        offset = int(request.args.get('offset', 0))
        
        conn = psycopg2.connect(
            dbname="hawc_manual_extraction",
            user="dakshjoshi",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Get total count first
        cur.execute("SELECT COUNT(*) as total FROM manual_extraction_questions;")
        total_count = cur.fetchone()["total"]
        
        # Fetch rows ordered by created_at DESC
        cur.execute("""
            SELECT id, question_type, question_image, explanation_text, explanation_image,
                   option_a_image, option_b_image, option_c_image, option_d_image,
                   correct_option, true_false_answer, answer_text, answer_image,
                   assertion_image, reason_image, ar_options, ar_correct_option,
                   medium, class, subject, sub_subject, unit_name, chapter_name,
                   stream_selection, topic_selection, difficulty, cognitive_level,
                   created_at,
                   question_text_typed, option_a_text, option_b_text, option_c_text, option_d_text,
                   assertion_text, reason_text, correct_options_multi, match_left_items,
                   match_right_items, match_correct_pairs, stream_selection_multi
            FROM manual_extraction_questions
            ORDER BY created_at DESC, id DESC
            LIMIT %s OFFSET %s;
        """, (limit, offset))
        
        rows = cur.fetchall()
        cur.close()
        conn.close()
        
        records = []
        for row in rows:
            created_at_iso = row["created_at"].isoformat() if row["created_at"] else None
            
            records.append({
                "id": row["id"],
                "question_type": row["question_type"],
                "question_image": row["question_image"],
                "explanation_text": row["explanation_text"],
                "explanation_image": row["explanation_image"],
                "option_a_image": row["option_a_image"],
                "option_b_image": row["option_b_image"],
                "option_c_image": row["option_c_image"],
                "option_d_image": row["option_d_image"],
                "correct_option": row["correct_option"],
                "true_false_answer": row["true_false_answer"],
                "answer_text": row["answer_text"],
                "answer_image": row["answer_image"],
                "assertion_image": row["assertion_image"],
                "reason_image": row["reason_image"],
                "ar_options": row["ar_options"],
                "ar_correct_option": row["ar_correct_option"],
                "medium": row["medium"],
                "class": row["class"],
                "subject": row["subject"],
                "sub_subject": row["sub_subject"],
                "unit_name": row["unit_name"],
                "chapter_name": row["chapter_name"],
                "stream_selection": row["stream_selection"],
                "topic_selection": row["topic_selection"],
                "difficulty": row["difficulty"],
                "cognitive_level": row["cognitive_level"],
                "created_at": created_at_iso,
                "question_text_typed": row.get("question_text_typed") or "",
                "option_a_text": row.get("option_a_text") or "",
                "option_b_text": row.get("option_b_text") or "",
                "option_c_text": row.get("option_c_text") or "",
                "option_d_text": row.get("option_d_text") or "",
                "assertion_text": row.get("assertion_text") or "",
                "reason_text": row.get("reason_text") or "",
                "correct_options_multi": row.get("correct_options_multi"),
                "match_left_items": row.get("match_left_items"),
                "match_right_items": row.get("match_right_items"),
                "match_correct_pairs": row.get("match_correct_pairs"),
                "stream_selection_multi": row.get("stream_selection_multi")
            })
            
        response = jsonify({
            "records": records,
            "total": total_count
        })
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL MANUAL EXTRACTION LIST ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/manual-extraction/records/<int:record_id>', methods=['PUT', 'OPTIONS'])
def update_manual_extraction_question(record_id):
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        data = request.json
        if not data:
            return _corsify_actual_response(jsonify({"error": "No data provided"})), 400
            
        question_type = data.get("question_type")
        question_image = data.get("question_image")
        option_a_image = data.get("option_a_image")
        option_b_image = data.get("option_b_image")
        option_c_image = data.get("option_c_image")
        option_d_image = data.get("option_d_image")
        correct_option = data.get("correct_option")
        true_false_answer = data.get("true_false_answer")
        answer_text = data.get("answer_text")
        answer_image = data.get("answer_image")
        explanation_text = data.get("explanation_text")
        explanation_image = data.get("explanation_image")
        assertion_image = data.get("assertion_image")
        reason_image = data.get("reason_image")
        
        ar_options = data.get("ar_options")
        ar_correct_option = data.get("ar_correct_option")
        
        medium = data.get("medium")
        class_val = data.get("class")
        subject = data.get("subject")
        sub_subject = data.get("sub_subject")
        unit_name = data.get("unit_name")
        chapter_name = data.get("chapter_name")
        stream_selection = data.get("stream_selection")
        topic_selection = data.get("topic_selection")
        difficulty = data.get("difficulty")
        cognitive_level = data.get("cognitive_level")

        # New fields
        question_text_typed = data.get("question_text_typed")
        option_a_text = data.get("option_a_text")
        option_b_text = data.get("option_b_text")
        option_c_text = data.get("option_c_text")
        option_d_text = data.get("option_d_text")
        assertion_text = data.get("assertion_text")
        reason_text = data.get("reason_text")
        
        correct_options_multi = data.get("correct_options_multi")
        match_left_items = data.get("match_left_items")
        match_right_items = data.get("match_right_items")
        match_correct_pairs = data.get("match_correct_pairs")
        stream_selection_multi = data.get("stream_selection_multi")
        
        ar_options_json = None
        if ar_options:
            if isinstance(ar_options, str):
                try:
                    ar_options_json = json.loads(ar_options)
                except Exception:
                    ar_options_json = [ar_options]
            else:
                ar_options_json = ar_options

        def to_jsonb(val):
            if val is None:
                return None
            if isinstance(val, str):
                try:
                    return json.loads(val)
                except Exception:
                    return val
            return val

        correct_options_multi_json = to_jsonb(correct_options_multi)
        match_left_items_json = to_jsonb(match_left_items)
        match_right_items_json = to_jsonb(match_right_items)
        match_correct_pairs_json = to_jsonb(match_correct_pairs)
        stream_selection_multi_json = to_jsonb(stream_selection_multi)

        correct_options_multi_str = json.dumps(correct_options_multi_json) if correct_options_multi_json is not None else None
        match_left_items_str = json.dumps(match_left_items_json) if match_left_items_json is not None else None
        match_right_items_str = json.dumps(match_right_items_json) if match_right_items_json is not None else None
        match_correct_pairs_str = json.dumps(match_correct_pairs_json) if match_correct_pairs_json is not None else None
        stream_selection_multi_str = json.dumps(stream_selection_multi_json) if stream_selection_multi_json is not None else None
        
        conn = psycopg2.connect(
            dbname="hawc_manual_extraction",
            user="dakshjoshi",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        cur.execute("""
            UPDATE manual_extraction_questions
            SET question_type = %s, question_image = %s, option_a_image = %s, option_b_image = %s, option_c_image = %s, option_d_image = %s,
                correct_option = %s, true_false_answer = %s, answer_text = %s, answer_image = %s, explanation_text = %s, explanation_image = %s,
                assertion_image = %s, reason_image = %s, ar_options = %s, ar_correct_option = %s,
                medium = %s, class = %s, subject = %s, sub_subject = %s, unit_name = %s, chapter_name = %s,
                stream_selection = %s, topic_selection = %s, difficulty = %s, cognitive_level = %s,
                question_text_typed = %s, option_a_text = %s, option_b_text = %s, option_c_text = %s, option_d_text = %s,
                assertion_text = %s, reason_text = %s, correct_options_multi = %s, match_left_items = %s,
                match_right_items = %s, match_correct_pairs = %s, stream_selection_multi = %s
            WHERE id = %s;
        """, (
            question_type, question_image, option_a_image, option_b_image, option_c_image, option_d_image,
            correct_option, true_false_answer, answer_text, answer_image, explanation_text, explanation_image,
            assertion_image, reason_image, json.dumps(ar_options_json) if ar_options_json is not None else None, ar_correct_option,
            medium, class_val, subject, sub_subject, unit_name, chapter_name,
            stream_selection, topic_selection, difficulty, cognitive_level,
            question_text_typed, option_a_text, option_b_text, option_c_text, option_d_text,
            assertion_text, reason_text, correct_options_multi_str, match_left_items_str,
            match_right_items_str, match_correct_pairs_str, stream_selection_multi_str,
            record_id
        ))
        
        conn.commit()
        cur.close()
        conn.close()
        
        response = jsonify({"status": "success", "message": f"Question {record_id} updated successfully"})
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL MANUAL EXTRACTION UPDATE ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/manual-extraction/records/<int:record_id>', methods=['DELETE', 'OPTIONS'])
def delete_manual_extraction_question(record_id):
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        conn = psycopg2.connect(
            dbname="hawc_manual_extraction",
            user="dakshjoshi",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        cur.execute("DELETE FROM manual_extraction_questions WHERE id = %s;", (record_id,))
        conn.commit()
        cur.close()
        conn.close()
        response = jsonify({"status": "success", "message": f"Question {record_id} deleted successfully"})
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL MANUAL EXTRACTION DELETE ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/dashboard-metrics', methods=['GET', 'OPTIONS'])
def dashboard_metrics():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # 1. Total Questions
        cur.execute("SELECT COUNT(*) as total FROM generated_questions;")
        total_q = cur.fetchone()["total"]
        
        # 2. Difficulty Distribution
        cur.execute("SELECT difficulty, COUNT(*) as count FROM generated_questions GROUP BY difficulty;")
        diff_rows = cur.fetchall()
        diff_dist = {str(i): 0 for i in range(1, 7)}
        for r in diff_rows:
            d_val = r["difficulty"]
            if d_val and str(d_val) in diff_dist:
                diff_dist[str(d_val)] = r["count"]
                
        # 3. Stream Distribution
        cur.execute("SELECT stream_selection FROM generated_questions;")
        stream_rows = cur.fetchall()
        stream_dist = {"JEE": 0, "NEET": 0, "CBSE": 0}
        for r in stream_rows:
            val = r["stream_selection"]
            if val:
                parts = [p.strip().upper() for p in val.split(",")]
                for part in parts:
                    if part in stream_dist:
                        stream_dist[part] += 1
                        
        cur.close()
        conn.close()
        
        payload = {
            "total_questions": total_q,
            "difficulty_distribution": diff_dist,
            "stream_distribution": stream_dist
        }
        
        response = jsonify(payload)
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL DASHBOARD METRICS ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/export-pdf', methods=['POST', 'OPTIONS'])
def export_pdf():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        data = request.json
        if not data:
            return _corsify_actual_response(jsonify({"error": "No data provided"})), 400
            
        question_text = data.get("question_text", "")
        options = data.get("options", [])
        correct_answer = data.get("correct_answer", "")
        explanation = data.get("explanation", "")
        metadata = data.get("metadata", {})
        
        # Build ReportLab PDF
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            leftMargin=0.75*inch,
            rightMargin=0.75*inch,
            topMargin=0.75*inch,
            bottomMargin=0.75*inch
        )
        
        styles = getSampleStyleSheet()
        
        # Custom styles for A4 layout with clean spacing
        question_style = ParagraphStyle(
            name='QuestionStyle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=12,
            leading=16,
            textColor=colors.HexColor('#0F172A'),
            spaceAfter=12
        )
        
        option_style = ParagraphStyle(
            name='OptionStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=15,
            textColor=colors.HexColor('#334155'),
            leftIndent=20,
            spaceAfter=8
        )
        
        answer_style = ParagraphStyle(
            name='AnswerStyle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=11,
            leading=15,
            textColor=colors.HexColor('#15803d'),
            spaceBefore=12,
            spaceAfter=6
        )
        
        explanation_style = ParagraphStyle(
            name='ExplanationStyle',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#475569'),
            spaceAfter=12
        )
        
        metadata_style = ParagraphStyle(
            name='MetadataStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            leading=12,
            textColor=colors.HexColor('#64748B'),
            spaceAfter=15
        )
        
        story = []
        
        # Title Header
        header_style = ParagraphStyle(
            name='HeaderStyle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=14,
            leading=18,
            textColor=colors.HexColor('#0F172A'),
            spaceAfter=15,
            alignment=1 # Center
        )
        story.append(Paragraph("HAWC ACADEMIC REPOSITORY EXPORT", header_style))
        story.append(Spacer(1, 10))
        
        # Metadata block if available
        meta_str = f"<b>Subject:</b> {metadata.get('subject', 'N/A')} | <b>Chapter:</b> {metadata.get('chapter_name', 'N/A')} | <b>Difficulty:</b> {metadata.get('difficulty', 'N/A')}"
        story.append(Paragraph(meta_str, metadata_style))
        story.append(Spacer(1, 10))
        
        # Clean helper for LaTeX subscripts/superscripts to simple HTML tags for ReportLab
        def clean_html(text):
            text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            # Simple LaTeX cleanup for print:
            # Replace inline $...$ or $$...$$
            # Replace subscripts like _2 or _{H2O}
            # Replace superscripts like ^2 or ^{...}
            import re
            text = re.sub(r'\$+(.*?)\$+', r'\1', text)
            text = re.sub(r'_(?:{(.*?)})', r'<sub>\1</sub>', text)
            text = re.sub(r'_(.)', r'<sub>\1</sub>', text)
            text = re.sub(r'\^(?:{(.*?)})', r'<sup>\1</sup>', text)
            text = re.sub(r'\^(.)', r'<sup>\1</sup>', text)
            return text
            
        story.append(Paragraph(f"<b>Question:</b> {clean_html(question_text)}", question_style))
        
        # Options
        for idx, opt in enumerate(options):
            label = chr(65 + idx) # A, B, C, D
            story.append(Paragraph(f"<b>({label})</b> {clean_html(opt)}", option_style))
            
        # Correct Answer
        story.append(Paragraph(f"<b>Correct Answer:</b> {clean_html(correct_answer)}", answer_style))
        
        # Explanation
        if explanation:
            story.append(Paragraph(f"<b>Explanation:</b> {clean_html(explanation)}", explanation_style))
            
        doc.build(story)
        buffer.seek(0)
        
        response = send_file(
            buffer,
            as_attachment=True,
            download_name="question_export.pdf",
            mimetype="application/pdf"
        )
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL PDF EXPORT ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/export-docx', methods=['POST', 'OPTIONS'])
def export_docx():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
        
    try:
        data = request.json
        if not data:
            return _corsify_actual_response(jsonify({"error": "No data provided"})), 400
            
        question_text = data.get("question_text", "")
        options = data.get("options", [])
        correct_answer = data.get("correct_answer", "")
        explanation = data.get("explanation", "")
        metadata = data.get("metadata", {})
        
        doc = Document()
        
        # Set margins
        for section in doc.sections:
            section.top_margin = Inches(0.75)
            section.bottom_margin = Inches(0.75)
            section.left_margin = Inches(0.75)
            section.right_margin = Inches(0.75)
            
        # Header title
        title_p = doc.add_paragraph()
        title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        title_run = title_p.add_run("HAWC ACADEMIC REPOSITORY EXPORT")
        title_run.bold = True
        title_run.font.name = 'Arial'
        title_run.font.size = Pt(14)
        
        # Metadata paragraph
        meta_p = doc.add_paragraph()
        meta_p.paragraph_format.space_after = Pt(12)
        meta_run = meta_p.add_run(
            f"Subject: {metadata.get('subject', 'N/A')} | "
            f"Chapter: {metadata.get('chapter_name', 'N/A')} | "
            f"Difficulty: {metadata.get('difficulty', 'N/A')}"
        )
        meta_run.font.name = 'Arial'
        meta_run.font.size = Pt(9.5)
        meta_run.font.color.rgb = RGBColor(100, 116, 139) # slate-500
        
        # Question paragraph - bold primary text
        q_p = doc.add_paragraph()
        q_p.paragraph_format.space_before = Pt(6)
        q_p.paragraph_format.space_after = Pt(12)
        q_run_label = q_p.add_run("Question: ")
        q_run_label.bold = True
        q_run_label.font.name = 'Arial'
        q_run_label.font.size = Pt(11.5)
        
        q_run_text = q_p.add_run(question_text)
        q_run_text.font.name = 'Arial'
        q_run_text.font.size = Pt(11.5)
        
        # Render options stacked with clean left indentation
        for idx, opt in enumerate(options):
            opt_p = doc.add_paragraph()
            opt_p.paragraph_format.left_indent = Inches(0.25)
            opt_p.paragraph_format.space_after = Pt(6)
            
            label = chr(65 + idx)
            opt_label_run = opt_p.add_run(f"({label}) ")
            opt_label_run.bold = True
            opt_label_run.font.name = 'Arial'
            opt_label_run.font.size = Pt(11)
            
            opt_run = opt_p.add_run(opt)
            opt_run.font.name = 'Arial'
            opt_run.font.size = Pt(11)
            
        # Correct answer paragraph
        ans_p = doc.add_paragraph()
        ans_p.paragraph_format.space_before = Pt(12)
        ans_p.paragraph_format.space_after = Pt(6)
        ans_label_run = ans_p.add_run("Correct Answer: ")
        ans_label_run.bold = True
        ans_label_run.font.name = 'Arial'
        ans_label_run.font.size = Pt(11)
        ans_label_run.font.color.rgb = RGBColor(21, 128, 61) # emerald-700
        
        ans_run = ans_p.add_run(correct_answer)
        ans_run.font.name = 'Arial'
        ans_run.font.size = Pt(11)
        
        # Explanation paragraph
        if explanation:
            exp_p = doc.add_paragraph()
            exp_p.paragraph_format.space_after = Pt(12)
            exp_label_run = exp_p.add_run("Explanation: ")
            exp_label_run.bold = True
            exp_label_run.font.name = 'Arial'
            exp_label_run.font.size = Pt(10.5)
            exp_label_run.font.color.rgb = RGBColor(71, 85, 105) # slate-600
            
            exp_run = exp_p.add_run(explanation)
            exp_run.italic = True
            exp_run.font.name = 'Arial'
            exp_run.font.size = Pt(10.5)
            exp_run.font.color.rgb = RGBColor(71, 85, 105)
            
        buffer = io.BytesIO()
        doc.save(buffer)
        buffer.seek(0)
        
        response = send_file(
            buffer,
            as_attachment=True,
            download_name="question_export.docx",
            mimetype="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL DOCX EXPORT ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

@app.route('/api/questions/<int:question_id>', methods=['DELETE', 'OPTIONS'])
def delete_question(question_id):
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("DELETE FROM generated_questions WHERE id = %s;", (question_id,))
        conn.commit()
        cur.close()
        conn.close()
        response = jsonify({"status": "success", "message": f"Question {question_id} deleted successfully"})
        return _corsify_actual_response(response)
    except Exception as e:
        print(f"CRITICAL DELETE ERROR: {str(e)}")
        response = jsonify({"error": str(e)})
        return _corsify_actual_response(response), 500

if __name__ == '__main__':
    init_db()
    # Running on port 8015 as required
    app.run(host='0.0.0.0', port=8015, debug=True)

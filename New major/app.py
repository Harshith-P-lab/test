from flask import Flask, send_from_directory, render_template, request, jsonify
from ultralytics import YOLO
import cv2, os, threading, json, time, shutil

app = Flask(__name__)

# ---------------- Configuration ----------------
MODEL_PATH = r"C:\Users\Harshith\OneDrive\Desktop\MAJOR_PROJECT_CODE\proper\best.pt"
VIDEO_FOLDER = r"C:\Users\Harshith\OneDrive\Desktop\New major\test"
CACHE_FILE = "analysis_history.json"
RESULTS_FOLDER = "results"  # folder to store image frames or result files

# Create results folder if not exists
os.makedirs(RESULTS_FOLDER, exist_ok=True)

# Load YOLO model
model = YOLO(MODEL_PATH)

# In-memory runtime data
progress_data = {}   # { video_name: progress_value }
alert_summary = {}   # { video_name: alert_count }
history_data = {}    # persistent cache

# Mapping from old labels -> new labels (migrate cached labels if needed)
OLD_TO_NEW_LABEL_MAP = {
    "Child Friendly": "Low Risk",
    "Teen Friendly": "Medium Concern",
    "Adult Only": "High Risk"
}

# ---------------- Helper Functions ----------------
def load_history():
    """Load cached analysis results and normalize old labels to new label names."""
    global history_data
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, 'r') as f:
            try:
                history_data = json.load(f)
            except:
                history_data = {}
    else:
        history_data = {}

    # Normalize any old labels in cache to new labels so front-end stays consistent
    changed = False
    for video, data in list(history_data.items()):
        if isinstance(data, dict) and "category" in data:
            old = data["category"]
            if old in OLD_TO_NEW_LABEL_MAP:
                history_data[video]["category"] = OLD_TO_NEW_LABEL_MAP[old]
                changed = True

    if changed:
        save_history()


def save_history():
    """Save results to cache"""
    with open(CACHE_FILE, 'w') as f:
        json.dump(history_data, f, indent=4)


def delete_old_entries(folder_path):
    """Delete data for videos removed from the folder"""
    global history_data
    existing_videos = set(os.listdir(folder_path))
    old_videos = [v for v in list(history_data.keys()) if v not in existing_videos]

    for video in old_videos:
        print(f"🗑️ Video '{video}' deleted — removing its cache and results...")

        # Remove result images/folders
        result_dir = os.path.join(RESULTS_FOLDER, os.path.splitext(video)[0])
        if os.path.exists(result_dir):
            shutil.rmtree(result_dir)

        # Remove from history
        del history_data[video]

    if old_videos:
        save_history()


def analyze_video(video_path, video_name):
    """Analyze one video using YOLO and categorize as Low/Medium/High risk"""
    print(f"🔍 Analyzing video: {video_name}")
    progress_data[video_name] = 0

    try:
        cap = cv2.VideoCapture(video_path)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        if total_frames <= 0:
            total_frames = 100  # fallback if metadata missing

        frame_count = 0
        alert_count = 0

        # Create a folder to store results for this video
        video_result_dir = os.path.join(RESULTS_FOLDER, os.path.splitext(video_name)[0])
        os.makedirs(video_result_dir, exist_ok=True)

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            frame_count += 1
            # run inference on frame
            results = model(frame, conf=0.1)

            # Count detections (any detection counts as an alert in this simple heuristic)
            if len(results[0].boxes) > 0:
                alert_count += 1

                # Save one frame every 30 detections as an example snapshot
                if alert_count % 30 == 0:
                    frame_path = os.path.join(video_result_dir, f"frame_{alert_count}.jpg")
                    cv2.imwrite(frame_path, frame)

            # Update progress
            progress = int(100 * frame_count / total_frames)
            # clamp 0..100
            if progress < 0:
                progress = 0
            elif progress > 100:
                progress = 100
            progress_data[video_name] = progress

            if frame_count % 10 == 0:
                print(f"{video_name}: {progress}% complete...")

        cap.release()
        progress_data[video_name] = 100
        alert_summary[video_name] = alert_count

        # Categorize video using the new labels: Low Risk / Medium Concern / High Risk
        if alert_count < 10:
            category = "Low Risk"
        elif alert_count < 50:
            category = "Medium Concern"
        else:
            category = "High Risk"

        # Save results in cache
        history_data[video_name] = {
            "alerts": alert_count,
            "category": category
        }
        save_history()

        print(f"✅ Finished {video_name} | {category} ({alert_count} detections)")

    except Exception as e:
        print(f"❌ Error analyzing {video_name}: {e}")
        progress_data[video_name] = -1


# ---------------- Flask Routes ----------------
@app.route('/')
def index():
    return render_template('index.html')


@app.route('/analyze', methods=['POST'])
def analyze():
    load_history()
    folder_path = request.form.get('folder') or VIDEO_FOLDER

    if not os.path.exists(folder_path):
        return jsonify({"error": "Invalid folder path."}), 400

    # Step 1: Clean up deleted videos
    delete_old_entries(folder_path)

    # Step 2: Get all .mp4 videos
    videos = [f for f in os.listdir(folder_path) if f.endswith(".mp4")]
    if not videos:
        return jsonify({"error": "No videos found in folder."}), 400

    # Step 3: Find new videos to analyze
    new_videos = [v for v in videos if v not in history_data]

    # Step 4: Start background threads for new videos
    for video in new_videos:
        video_path = os.path.join(folder_path, video)
        threading.Thread(target=analyze_video, args=(video_path, video), daemon=True).start()

    return jsonify({
        "videos": videos,
        "already_analyzed": [v for v in videos if v in history_data],
        "new_videos": new_videos,
        "history": history_data
    })


@app.route('/videos/<path:filename>')
def serve_video(filename):
    """Serve video files from the VIDEO_FOLDER"""
    return send_from_directory(VIDEO_FOLDER, filename)


@app.route('/progress/<video>')
def progress(video):
    progress = progress_data.get(video, 100 if video in history_data else 0)
    alerts = alert_summary.get(video, history_data.get(video, {}).get("alerts", 0))
    category = history_data.get(video, {}).get("category", "Pending")
    return jsonify({
        "progress": progress,
        "alerts": alerts,
        "category": category
    })


if __name__ == '__main__':
    load_history()
    delete_old_entries(VIDEO_FOLDER)  # clean on start
    app.run(debug=True)

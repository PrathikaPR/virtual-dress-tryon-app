import cv2
import mediapipe as mp
import numpy as np
import time
import os
import sys

# -------------------------------
# 1. Initialize MediaPipe Modules
# -------------------------------
mp_pose = mp.solutions.pose
mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

pose = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)
hands = mp_hands.Hands(static_image_mode=False, max_num_hands=2, min_detection_confidence=0.7)

# -------------------------------
# 2. Get Jewel Image Path
# -------------------------------
if len(sys.argv) < 3:
    print("Usage: python jewel.py path_to_jewel_image save_dir")
    exit()

dress_path = sys.argv[1]
save_dir   = sys.argv[2]

if not os.path.isfile(dress_path):
    print(f"Error: Jewel image file does not exist: {dress_path}")
    exit()

dress = cv2.imread(dress_path, cv2.IMREAD_UNCHANGED)
if dress is None:
    print("Failed to load image. Exiting...")
    exit()

if dress.shape[2] != 4:
    alpha = np.ones((dress.shape[0], dress.shape[1], 1), dtype=dress.dtype) * 255
    dress = np.concatenate([dress, alpha], axis=2)

dress = cv2.resize(dress, (512, 512), interpolation=cv2.INTER_AREA)

# -------------------------------
# 3. Set screenshot save directory
# -------------------------------
os.makedirs(save_dir, exist_ok=True)

# -------------------------------
# 4. Open Webcam
# -------------------------------
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("Cannot open camera. Exiting...")
    exit()
print("CAMERA_READY", flush=True)

screen_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
screen_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

# -------------------------------
# 5. Button and overlay settings
# -------------------------------
button_w, button_h = 80, 40
spacing = 8
scale_w = 1.0
scale_h = 1.0
vertical_offset = 0
cooldown = 0.3
last_tap_time = 0
button_color = (128, 0, 128)
hover_color = (180, 0, 180)
border_radius = 10

# Countdown state
countdown_active = False
countdown_start  = 0
COUNTDOWN_SECS   = 5

screenshot_message = ""
message_time = 0

# -------------------------------
# 6. Overlay function
# -------------------------------
def overlay_dress(frame, dress_img, landmarks, scale_w=1.0, scale_h=1.0, vertical_offset=0):
    h, w, _ = frame.shape
    try:
        left_shoulder  = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
        right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
        lx = int(left_shoulder.x * w)
        rx = int(right_shoulder.x * w)
        ly = int(left_shoulder.y * h)
        ry = int(right_shoulder.y * h)
        mid_x      = (lx + rx) // 2
        shoulder_y = (ly + ry) // 2
        neck_y     = shoulder_y - int(0.05 * h) + vertical_offset
        jewel_width  = int(abs(rx - lx) * 1.3 * scale_w)
        jewel_height = int(jewel_width * 0.4 * scale_h)

        if jewel_width <= 0 or jewel_height <= 0:
            return frame

        dress_resized = cv2.resize(dress_img, (jewel_width, jewel_height), interpolation=cv2.INTER_AREA)

        x_start = max(mid_x - jewel_width // 2, 0)
        y_start = max(neck_y - jewel_height // 2, 0)
        x_end   = min(x_start + jewel_width, w)
        y_end   = min(y_start + jewel_height, h)

        dress_crop = dress_resized[:y_end - y_start, :x_end - x_start]
        alpha_s = dress_crop[:, :, 3] / 255.0
        alpha_l = 1.0 - alpha_s

        for c in range(3):
            frame[y_start:y_end, x_start:x_end, c] = (
                alpha_s * dress_crop[:, :, c] +
                alpha_l * frame[y_start:y_end, x_start:x_end, c]
            )
    except:
        pass
    return frame

# -------------------------------
# 7. Screenshot filename helper
# -------------------------------
def get_next_filename():
    i = 1
    while True:
        filename = os.path.join(save_dir, f"jewelimg{i}.png")
        if not os.path.exists(filename):
            return filename
        i += 1

def save_screenshot(clean_frame):
    global screenshot_message, message_time
    filename = get_next_filename()
    success = cv2.imwrite(filename, clean_frame)
    if success:
        print(f"Screenshot saved as {filename}")
        screenshot_message = "Screenshot saved!"
        message_time = time.time()
    else:
        print(f"Failed to save screenshot: {filename}")

# -------------------------------
# 8. Main Loop
# -------------------------------
while True:
    ret, frame = cap.read()
    if not ret:
        continue

    frame = cv2.resize(frame, (screen_w, screen_h))
    h, w, _ = frame.shape
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    clean_frame = frame.copy()

    results_pose  = pose.process(frame_rgb)
    results_hands = hands.process(frame_rgb)

    top_y = 10
    buttons = {
        "Height+": (10, top_y, 10 + button_w, top_y + button_h),
        "Height-": (10 + (button_w + spacing), top_y, 10 + 2*button_w + spacing, top_y + button_h),
        "Width+":  (10 + 2*(button_w + spacing), top_y, 10 + 3*button_w + 2*spacing, top_y + button_h),
        "Width-":  (10 + 3*(button_w + spacing), top_y, 10 + 4*button_w + 3*spacing, top_y + button_h),
        "Up+":     (10 + 4*(button_w + spacing), top_y, 10 + 5*button_w + 4*spacing, top_y + button_h),
        "Down+":   (10 + 5*(button_w + spacing), top_y, 10 + 6*button_w + 5*spacing, top_y + button_h),
        "Screenshot": (
            w - button_w - 10,
            (h // 2) - (button_h // 2),
            w - 10,
            (h // 2) + (button_h // 2)
        ),
    }

    if results_pose.pose_landmarks:
        clean_frame = overlay_dress(clean_frame, dress, results_pose.pose_landmarks.landmark, scale_w, scale_h, vertical_offset)
        frame       = overlay_dress(frame, dress, results_pose.pose_landmarks.landmark, scale_w, scale_h, vertical_offset)
        mp_draw.draw_landmarks(frame, results_pose.pose_landmarks, mp_pose.POSE_CONNECTIONS)

    fingertip_x, fingertip_y = None, None
    if results_hands.multi_hand_landmarks:
        for hand_landmarks in results_hands.multi_hand_landmarks:
            mp_draw.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)
            index_tip   = hand_landmarks.landmark[8]
            fingertip_x = int(index_tip.x * w)
            fingertip_y = int(index_tip.y * h)

            if time.time() - last_tap_time > cooldown:
                for name, (bx1, by1, bx2, by2) in buttons.items():
                    if bx1 <= fingertip_x <= bx2 and by1 <= fingertip_y <= by2:
                        if name == "Height+":
                            scale_h += 0.05
                        elif name == "Height-":
                            scale_h = max(0.1, scale_h - 0.05)
                        elif name == "Width+":
                            scale_w += 0.05
                        elif name == "Width-":
                            scale_w = max(0.1, scale_w - 0.05)
                        elif name == "Up+":
                            vertical_offset -= 5
                        elif name == "Down+":
                            vertical_offset += 5
                        elif name == "Screenshot":
                            if not countdown_active:
                                countdown_active = True
                                countdown_start  = time.time()
                        last_tap_time = time.time()
                        break

    # Draw buttons
    for name, (bx1, by1, bx2, by2) in buttons.items():
        color = button_color
        if fingertip_x is not None and fingertip_y is not None and bx1 <= fingertip_x <= bx2 and by1 <= fingertip_y <= by2:
            color = hover_color
        cv2.rectangle(frame, (bx1 + border_radius, by1), (bx2 - border_radius, by2), color, -1)
        cv2.rectangle(frame, (bx1, by1 + border_radius), (bx2, by2 - border_radius), color, -1)
        cv2.circle(frame, (bx1 + border_radius, by1 + border_radius), border_radius, color, -1)
        cv2.circle(frame, (bx2 - border_radius, by1 + border_radius), border_radius, color, -1)
        cv2.circle(frame, (bx1 + border_radius, by2 - border_radius), border_radius, color, -1)
        cv2.circle(frame, (bx2 - border_radius, by2 - border_radius), border_radius, color, -1)
        cv2.putText(frame, name, (bx1 + 8, by1 + 25), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)

    # --- Countdown display & trigger ---
    if countdown_active:
        elapsed   = time.time() - countdown_start
        remaining = COUNTDOWN_SECS - int(elapsed)
        if elapsed >= COUNTDOWN_SECS:
            save_screenshot(clean_frame)
            countdown_active = False
        else:
            num_text   = str(remaining)
            font_scale = 2
            thickness  = 3
            text_size  = cv2.getTextSize(num_text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, thickness)[0]
            tx = (w - text_size[0]) // 2
            ty = (h + text_size[1]) // 2
            cv2.putText(frame, num_text, (tx + 2, ty + 2),
                        cv2.FONT_HERSHEY_SIMPLEX, font_scale, (0, 0, 0), thickness + 2)
            cv2.putText(frame, num_text, (tx, ty),
                        cv2.FONT_HERSHEY_SIMPLEX, font_scale, (0, 220, 255), thickness)

    # Display message for 2 seconds
    if screenshot_message and time.time() - message_time < 2:
        size = cv2.getTextSize(screenshot_message, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)[0]
        x = (w - size[0]) // 2
        cv2.putText(frame, screenshot_message, (x, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 0, 0), 2)

    cv2.namedWindow("Dress/Jewel Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN)
    cv2.setWindowProperty("Dress/Jewel Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
    cv2.imshow("Dress/Jewel Try-On + Landmarks", frame)

    key = cv2.waitKey(1) & 0xFF
    if key == ord('s'):
        if not countdown_active:
            countdown_active = True
            countdown_start  = time.time()
    elif key == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
cv2.waitKey(1)
cv2.destroyAllWindows()
cv2.waitKey(1)
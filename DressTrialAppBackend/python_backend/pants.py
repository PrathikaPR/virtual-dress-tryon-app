import cv2
import mediapipe as mp
import numpy as np
import time
import os
import sys

# -------------------------------
# 1. Initialize MediaPipe
# -------------------------------
mp_pose = mp.solutions.pose
mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

pose = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)
hands = mp_hands.Hands(static_image_mode=False, max_num_hands=2, min_detection_confidence=0.7)

# -------------------------------
# 2. Get Pants Image Path from Command Line
# -------------------------------
if len(sys.argv) < 3:
    print("Usage: python pants.py path_to_pants_image save_dir")
    exit()

pants_path = sys.argv[1]
save_dir   = sys.argv[2] 

if not os.path.isfile(pants_path):
    print(f"Error: Pants image file does not exist: {pants_path}")
    exit()

pants = cv2.imread(pants_path, cv2.IMREAD_UNCHANGED)
if pants is None:
    print("Failed to read pants image. Exiting...")
    exit()

if pants.shape[2] != 4:
    alpha = np.ones((pants.shape[0], pants.shape[1], 1), dtype=pants.dtype) * 255
    pants = np.concatenate([pants, alpha], axis=2)

# -------------------------------
# 3. Set screenshot save directory
# -------------------------------
os.makedirs(save_dir, exist_ok=True)

# -------------------------------
# 4. Open Webcam (try multiple backends)
# -------------------------------
def open_webcam():
    backends = [cv2.CAP_DSHOW, cv2.CAP_MSMF, cv2.CAP_ANY]
    for backend in backends:
        cap = cv2.VideoCapture(0, backend)
        time.sleep(1)
        if cap.isOpened():
            print(f"Camera opened with backend: {backend}")
            print("CAMERA_READY", flush=True) 
            return cap
        else:
            cap.release()
    return None

cap = open_webcam()
if cap is None:
    print("Cannot open camera with any backend. Exiting.")
    exit()

# -------------------------------
# 5. Buttons
# -------------------------------
button_w, button_h = 100, 40
spacing = 8
scale_h = 1.0
scale_w = 1.0
vertical_offset = 0
cooldown = 0.3
last_tap_time = 0
button_color = (0, 128, 255)
hover_color = (0, 180, 255)
border_radius = 10

buttons = {
    "Height+": (10, 10, 10 + button_w, 10 + button_h),
    "Height-": (10 + (button_w + spacing), 10, 10 + 2*button_w + spacing, 10 + button_h),
    "Width+":  (10 + 2*(button_w + spacing), 10, 10 + 3*button_w + 2*spacing, 10 + button_h),
    "Width-":  (10 + 3*(button_w + spacing), 10, 10 + 4*button_w + 3*spacing, 10 + button_h),
    "Up+":     (10 + 4*(button_w + spacing), 10, 10 + 5*button_w + 4*spacing, 10 + button_h),
    "Down+":   (10 + 5*(button_w + spacing), 10, 10 + 6*button_w + 5*spacing, 10 + button_h),
}

# -------------------------------
# 6. Overlay Pants Function
# -------------------------------
def overlay_pants(frame, pants_img, landmarks, w, h, scale_h=1.0, scale_w=1.0,
                  vertical_offset=0, width_multiplier=1.0):
    try:
        left_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP]
        right_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP]
        left_ankle = landmarks[mp_pose.PoseLandmark.LEFT_ANKLE]
        right_ankle = landmarks[mp_pose.PoseLandmark.RIGHT_ANKLE]

        x1 = int(min(left_hip.x, right_hip.x) * w)
        x2 = int(max(left_hip.x, right_hip.x) * w)
        y1 = int(min(left_hip.y, right_hip.y) * h)
        y2 = int(max(left_ankle.y, right_ankle.y) * h)

        width = max(1, int((x2 - x1) * 2 * scale_w * width_multiplier))
        height = max(1, int((y2 - y1) * scale_h))
        pants_resized = cv2.resize(pants_img, (width, height))

        x_center = (x1 + x2) // 2
        x_start = max(x_center - width // 2, 0)
        y_start = max(y1 + vertical_offset, 0)
        x_end = min(x_start + width, w)
        y_end = min(y_start + height, h)

        pants_crop = pants_resized[:y_end - y_start, :x_end - x_start]
        alpha_s = pants_crop[:, :, 3] / 255.0
        alpha_l = 1.0 - alpha_s

        for c in range(3):
            frame[y_start:y_end, x_start:x_end, c] = (
                alpha_s * pants_crop[:, :, c] +
                alpha_l * frame[y_start:y_end, x_start:x_end, c]
            )
    except:
        pass
    return frame

# -------------------------------
# 7. Screenshot Helper
# -------------------------------
def get_next_counter():
    i = 1
    while True:
        filename = os.path.join(save_dir, f"pantimg{i}.png")
        if not os.path.exists(filename):
            return i
        i += 1

screenshot_counter = get_next_counter()
screenshot_message = ""
message_time = 0

# Countdown state
countdown_active = False
countdown_start  = 0
COUNTDOWN_SECS   = 5

def save_screenshot(clean_frame):
    global screenshot_counter, screenshot_message, message_time
    filename = os.path.join(save_dir, f"pantimg{screenshot_counter}.png")
    success = cv2.imwrite(filename, clean_frame)
    if success:
        print(f"Screenshot saved in {filename}")
        screenshot_message = "Screenshot saved!"
        message_time = time.time()
        screenshot_counter += 1
    else:
        print(f"Failed to save screenshot: {filename}")

# -------------------------------
# 8. Main Loop
# -------------------------------
while True:
    ret, frame = cap.read()
    if not ret:
        print("Failed to grab frame")
        continue

    h, w, _ = frame.shape
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results_pose = pose.process(frame_rgb)
    results_hands = hands.process(frame_rgb)
    clean_frame = frame.copy()

    if results_pose.pose_landmarks:
        width_multiplier = 2.0
        clean_frame = overlay_pants(clean_frame, pants, results_pose.pose_landmarks.landmark,
                                    w, h, scale_h, scale_w, vertical_offset, width_multiplier)
        frame = overlay_pants(frame, pants, results_pose.pose_landmarks.landmark,
                              w, h, scale_h, scale_w, vertical_offset, width_multiplier)
        mp_draw.draw_landmarks(frame, results_pose.pose_landmarks, mp_pose.POSE_CONNECTIONS)

    fingertip_x, fingertip_y = None, None
    if results_hands.multi_hand_landmarks:
        for hand_landmarks in results_hands.multi_hand_landmarks:
            mp_draw.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)
            index_tip = hand_landmarks.landmark[8]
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

    mid_y = h // 2
    buttons["Screenshot"] = (w - button_w - 10, mid_y - button_h // 2,
                              w - 10, mid_y + button_h // 2)

    # Draw buttons
    for name, (bx1, by1, bx2, by2) in buttons.items():
        hover = (fingertip_x is not None and fingertip_y is not None and
                 bx1 <= fingertip_x <= bx2 and by1 <= fingertip_y <= by2)
        color = hover_color if hover else button_color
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

    # Screenshot message
    if screenshot_message and time.time() - message_time < 2:
        text_size = cv2.getTextSize(screenshot_message, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)[0]
        text_x = (w - text_size[0]) // 2
        cv2.putText(frame, screenshot_message, (text_x, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

    cv2.namedWindow("Pants Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN)
    cv2.setWindowProperty("Pants Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
    cv2.imshow("Pants Try-On + Landmarks", frame)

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
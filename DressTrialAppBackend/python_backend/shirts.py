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
# 2. Get Shirt Image Path from Command Line
# -------------------------------
if len(sys.argv) < 3:
    print("Usage: python shirt.py path_to_shirt_image save_dir")
    exit()

shirt_path = sys.argv[1]
save_dir   = sys.argv[2] 

if not os.path.isfile(shirt_path):
    print(f"Error: Shirt image file does not exist: {shirt_path}")
    exit()

shirt = cv2.imread(shirt_path, cv2.IMREAD_UNCHANGED)
if shirt is None:
    print("Error: Could not read the image.")
    exit()

if shirt.shape[2] != 4:
    alpha = np.ones((shirt.shape[0], shirt.shape[1], 1), dtype=shirt.dtype) * 255
    shirt = np.concatenate([shirt, alpha], axis=2)

# -------------------------------
# 3. Set screenshot save directory
# -------------------------------
os.makedirs(save_dir, exist_ok=True)

# -------------------------------
# 4. Open Webcam (full-screen)
# -------------------------------
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("Cannot open camera")
    exit()
print("CAMERA_READY", flush=True)  

# -------------------------------
# 5. Define Buttons
# -------------------------------
button_w, button_h = 100, 40
spacing = 8
scale_w = 1.0
scale_h = 1.0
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
# 6. Overlay function for shirt
# -------------------------------
def overlay_shirt(frame, shirt_img, landmarks, w, h, scale_w=1.0, scale_h=1.0, vertical_offset=0):
    try:
        left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
        right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
        left_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP]
        right_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP]

        x1 = int(min(left_shoulder.x, right_shoulder.x) * w)
        x2 = int(max(left_shoulder.x, right_shoulder.x) * w)
        y1 = int(min(left_shoulder.y, right_shoulder.y) * h)
        y2 = int(max(left_hip.y, right_hip.y) * h)

        width = max(1, int((x2 - x1) * scale_w * 1.2))
        height = max(1, int((y2 - y1) * scale_h * 1.3))
        shirt_resized = cv2.resize(shirt_img, (width, height))

        x_center = (x1 + x2) // 2
        x_start = max(x_center - width // 2, 0)
        y_start = max(y1 + vertical_offset, 0)
        x_end = min(x_start + width, w)
        y_end = min(y_start + height, h)

        shirt_crop = shirt_resized[:y_end - y_start, :x_end - x_start]
        alpha_s = shirt_crop[:, :, 3] / 255.0
        alpha_l = 1.0 - alpha_s

        for c in range(3):
            frame[y_start:y_end, x_start:x_end, c] = (
                alpha_s * shirt_crop[:, :, c] +
                alpha_l * frame[y_start:y_end, x_start:x_end, c]
            )
    except:
        pass
    return frame

# -------------------------------
# 7. Screenshot helper
# -------------------------------
def get_next_counter():
    i = 1
    while True:
        filename = os.path.join(save_dir, f"shirtimg{i}.png")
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
    filename = os.path.join(save_dir, f"shirtimg{screenshot_counter}.png")
    success = cv2.imwrite(filename, clean_frame)
    if success:
        print(f"Screenshot saved as {filename}")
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
        continue

    h, w, _ = frame.shape
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    results_pose = pose.process(frame_rgb)
    results_hands = hands.process(frame_rgb)

    clean_frame = frame.copy()

    if results_pose.pose_landmarks:
        clean_frame = overlay_shirt(clean_frame, shirt, results_pose.pose_landmarks.landmark, w, h, scale_w, scale_h, vertical_offset)
        frame = overlay_shirt(frame, shirt, results_pose.pose_landmarks.landmark, w, h, scale_w, scale_h, vertical_offset)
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
    buttons["Screenshot"] = (w - button_w - 10, mid_y - button_h // 2, w - 10, mid_y + button_h // 2)

    # Draw buttons
    for name, (bx1, by1, bx2, by2) in buttons.items():
        color = button_color
        if fingertip_x is not None and fingertip_y is not None:
            if bx1 <= fingertip_x <= bx2 and by1 <= fingertip_y <= by2:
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

    # Show screenshot message for 2 seconds
    if screenshot_message and time.time() - message_time < 2:
        text_size = cv2.getTextSize(screenshot_message, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)[0]
        text_x = (w - text_size[0]) // 2
        cv2.putText(frame, screenshot_message, (text_x, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 0, 0), 2)

    cv2.namedWindow("Shirt Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN)
    cv2.setWindowProperty("Shirt Try-On + Landmarks", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
    cv2.imshow("Shirt Try-On + Landmarks", frame)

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
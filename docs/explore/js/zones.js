// Things you can look at. Each zone belongs to one object in map.js (by sprite name).
//
//   also: other sprites that open the same zone when clicked (optional).
//   areas: floor rectangles in tiles ({col, row, w, h}). Standing inside one with
//          your feet makes the zone active, so you can press E to open it.
//   prompt: shown at the bottom while the zone is active.
//   title, body: the panel's content. body is HTML.

export const ZONES = [
  {
    sprite: "pc_setup",
    areas: [{ col: 1, row: 4, w: 4, h: 1 }],
    prompt: "Look at the computer",
    title: "Software projects",
    body: `
      <p>My computer runs Arch Linux with the Hyprland window manager, which I configure myself. Most of my software is written here.</p>
      <ul>
        <li><strong>Live subtitle translator.</strong> Reads German subtitles off the screen with OCR and shows an English translation in an overlay, in real time. Python, OpenCV, Tesseract. <a href="https://github.com/Jubayer-Hossen/live-sub-translate" target="_blank" rel="noopener">Code</a></li>
        <li><strong>ASCII-CAM.</strong> Turns a webcam feed or a video into live ASCII art in the terminal. Python, OpenCV. <a href="https://github.com/Jubayer-Hossen/ASCII-CAM" target="_blank" rel="noopener">Code</a></li>
        <li><strong>Speed tracker.</strong> Web app that measures your speed from GPS, with a small REST API. Flask, SQLite. <a href="https://github.com/Jubayer-Hossen/speed_tracker" target="_blank" rel="noopener">Code</a></li>
        <li><strong>Chess</strong> and a <strong>job recruiting agency</strong> app, both Java desktop applications built with JavaFX. <a href="https://github.com/Jubayer-Hossen/Chess" target="_blank" rel="noopener">Chess code</a>, <a href="https://github.com/Jubayer-Hossen/JobRecruitingAgency" target="_blank" rel="noopener">recruiting app code</a></li>
      </ul>`,
  },
  {
    sprite: "robot2",
    also: ["robot1", "robot3"],
    areas: [{ col: 9, row: 7, w: 5, h: 3 }],
    prompt: "Look at the robots",
    title: "Hardware projects",
    body: `
      <ul>
        <li><strong>Line-following robot.</strong> An Arduino Nano robot that follows a line with five IR sensors and a PID controller. It handles turns, intersections and gaps in the line. <a href="https://github.com/Jubayer-Hossen/Line-Following-Robot" target="_blank" rel="noopener">Code</a></li>
        <li><strong>Soccer robot and CanSat.</strong> Arduino-based course projects at Independent University, Bangladesh. A CanSat is a satellite the size of a soda can.</li>
      </ul>
      <p>Building things that sense and react to the real world is a big part of why I study Infotronic Systems Engineering.</p>`,
  },
  {
    sprite: "bookshelf",
    areas: [{ col: 5, row: 4, w: 3, h: 1 }],
    prompt: "Look at the bookshelf",
    title: "Skills",
    body: `
      <dl>
        <dt>Programming</dt><dd>Python, C, C++, Java, JavaScript, PHP, SQL</dd>
        <dt>Embedded</dt><dd>Arduino, sensors and motor drivers, PID control</dd>
        <dt>Frameworks</dt><dd>Flask, JavaFX, OpenCV</dd>
        <dt>Tools</dt><dd>Git, Linux, Maven</dd>
        <dt>Languages</dt><dd>Bengali (C2), English (C1), German (A1)</dd>
      </dl>`,
  },
  {
    sprite: "blackboard",
    areas: [{ col: 8, row: 3, w: 2, h: 1 }],
    prompt: "Look at the blackboard",
    title: "Studies",
    body: `
      <dl>
        <dt>2025 to present</dt><dd>B.Sc. Infotronic Systems Engineering, Rhine-Waal University of Applied Sciences (Hochschule Rhein-Waal), Germany</dd>
        <dt>2023 to 2025</dt><dd>B.Sc. Computer Science and Engineering, Independent University, Bangladesh</dd>
      </dl>
      <p>I'm especially interested in IT security and in intelligent systems that combine hardware and software.</p>`,
  },
  {
    sprite: "world_map",
    areas: [{ col: 10, row: 3, w: 2, h: 1 }],
    prompt: "Look at the map",
    title: "From Bangladesh to Germany",
    body: `
      <p>I started studying computer science in Bangladesh, then moved to Germany to study Infotronic Systems Engineering. I now live in Duisburg.</p>
      <p>I'm looking for a Werkstudent position in software, embedded systems or IT security, to put what I'm learning into practice alongside my studies.</p>`,
  },
  {
    sprite: "pinboard",
    areas: [{ col: 12, row: 4, w: 1, h: 1 }, { col: 12, row: 5, w: 3, h: 1 }],
    prompt: "Read the pinboard",
    title: "Contact",
    body: `
      <p>The fastest way to reach me is email.</p>
      <ul class="contact">
        <li>Email: <a href="mailto:mail.jubayerhossen@gmail.com">mail.jubayerhossen@gmail.com</a></li>
        <li>LinkedIn: <a href="https://www.linkedin.com/in/jubayer-hossen-7612881a6/" target="_blank" rel="noopener">jubayer-hossen</a></li>
        <li>GitHub: <a href="https://github.com/Jubayer-Hossen" target="_blank" rel="noopener">Jubayer-Hossen</a></li>
      </ul>
      <p><a class="button" href="../cv.pdf" download="Hossen-Jubayer-CV.pdf">Download my CV (PDF)</a></p>`,
  },
];

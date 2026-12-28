export async function downloadImage(node, username) {
  if (!window.html2canvas) throw new Error("html2canvas didn't load.");
  const canvas = await window.html2canvas(node, {
    scale: 1,             
    imageTimeout: 3000,   
    backgroundColor: "#0f1318",
    windowWidth: 1920,
    logging: false,
    ignoreElements: (el) => el.id === "tip",
    onclone: (doc, clone) => {
      clone.classList.add("capture");
      doc.querySelectorAll("svg").forEach((svg) => {
        const box = svg.getBoundingClientRect();
        svg.setAttribute("width", box.width);
        svg.setAttribute("height", box.height);
      });
    },
  });
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser couldn't create the PNG.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${username}-codeforces-rewind.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
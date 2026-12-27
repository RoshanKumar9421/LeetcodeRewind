export async function downloadImage(node, username) {
  if (!window.html2canvas) throw new Error("html2canvas didn't load. Check your internet or Brave Shields.");
  const canvas = await window.html2canvas(node, {
    scale: 2,
    backgroundColor: "#141414",
    windowWidth: 1920, // always use the full desktop layout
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
  link.download = `${username}-leetcode-rewind.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
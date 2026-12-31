(function () {
  var input = document.getElementById("dir-search");
  var empty = document.getElementById("empty-state");
  var none = document.getElementById("no-results");
  if (!input || !empty || !none) return;
  input.addEventListener("input", function () {
    var q = input.value.trim();
    empty.hidden = q.length > 0;
    none.hidden = q.length === 0;
  });
})();

document$.subscribe(function() {
  var tables = document.querySelectorAll("article table:not([class])")
  tables.forEach(function(table) {
    // remove p from thead > tr > th
    var thead = table.getElementsByTagName('thead');
    var p = thead[0].getElementsByTagName('p');
    while(p[0])
      p[0].parentNode.innerHTML = p[0].innerHTML;

    if (table.closest('.table-no-sort')) {
      // no sorting for this
    } else {
      new Tablesort(table)
    }
  })

  // back btn @ download page
  if (window.location.href.indexOf("?src=getting_started") > -1) {
    var btn = document.getElementById("back_to_getting_started_btn");
    btn.style.display = "block";
  }

  const btn_show_all = "Show More";
  const btn_show_less = "Show Less";

  var minify_areas = document.querySelectorAll(".table-minify");
  minify_areas.forEach(function(minify_area) {
    // 1. Create the button element
    const button = document.createElement('button');

    // 2. Configure the button's text or properties
    button.textContent = btn_show_all;
    button.classList.add("toggle-btn");

    // 3. Add the click event listener
    button.addEventListener('click', () => {
      toggleRows(minify_area, button);
    });

    // 4. Append the button to the DOM (e.g., the body)
    const th = document.createElement('th');
    th.appendChild(button);
    th.colSpan = 100;
    th.style = "text-align: center;";

    const tr = document.createElement('tr');
    tr.appendChild(th);

    const thead = document.createElement('thead');
    thead.appendChild(tr);

    minify_area.querySelector("table").appendChild(thead);
  })

  // minify
  function toggleRows(minify_area, button) {
    // Find all elements with the hidden-row class
    const hiddenRows = minify_area.querySelectorAll('.hidden-row');

    // Check the current state by looking at the first hidden row
    if (hiddenRows[0].style.display === 'table-row') {
      // If they are currently visible, hide them again
      hiddenRows.forEach(row => row.style.display = 'none');
      button.textContent = btn_show_all;
    } else {
      // If they are currently hidden, make them visible
      // Note: Always use 'table-row' for <tr> elements instead of 'block' to prevent layout distortion.
      hiddenRows.forEach(row => row.style.display = 'table-row');
      button.textContent = btn_show_less;
    }
  }
})

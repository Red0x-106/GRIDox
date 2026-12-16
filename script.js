const spreadsheet = document.getElementById("spreadsheet");
const formulaInput = document.getElementById("formulaInput");
const nameBox = document.querySelector(".name-box");

const addRowButton = document.querySelector(".toolbar button:nth-of-type(9)");
const addColumnButton = document.querySelector(".toolbar button:nth-of-type(10)");
let rowCount = 10;
let columnCount = 10;
let selectedCell = null;
const cellData = {};
function getColumnName(number) {
    let name = "";

    while (number > 0) {
        let remainder = (number - 1) % 26;

        name = String.fromCharCode(65 + remainder) + name;

        number = Math.floor((number - 1) / 26);
    }

    return name;
}


function getCellName(row, column) {
    return getColumnName(column) + row;
}

function createGrid() {
    spreadsheet.innerHTML = "";
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const corner = document.createElement("th");
    corner.textContent = "";
    headerRow.appendChild(corner);

    for (let column = 1; column <= columnCount; column++) {
        const header = document.createElement("th");

        header.textContent = getColumnName(column);

        header.dataset.column = column;

        headerRow.appendChild(header);
    }

    thead.appendChild(headerRow);
    spreadsheet.appendChild(thead);

 
    const tbody = document.createElement("tbody");

    for (let row = 1; row <= rowCount; row++) {
        const tableRow = document.createElement("tr");


        const rowHeader = document.createElement("th");

        rowHeader.textContent = row;

        rowHeader.dataset.row = row;

        tableRow.appendChild(rowHeader);

    
        for (let column = 1; column <= columnCount; column++) {
            const cellName = getCellName(row, column);

            const cell = document.createElement("td");

            cell.dataset.cell = cellName;

            if (cellData[cellName] !== undefined) {
                cell.textContent = cellData[cellName];
            }

            tableRow.appendChild(cell);
        }

        tbody.appendChild(tableRow);
    }

    spreadsheet.appendChild(tbody);

    attachCellEvents();
}

function selectCell(cell) {
    if (!cell) {
        return;
    }

    document.querySelectorAll("#spreadsheet td.selected").forEach(function(oldCell) {
        oldCell.classList.remove("selected");
    });

    cell.classList.add("selected");

    selectedCell = cell;

    if (nameBox) {
        nameBox.value = cell.dataset.cell;
    }

    if (formulaInput) {
        formulaInput.value = cellData[cell.dataset.cell] || "";
    }

    updateStatus();
}
function saveCell(cell, value) {
    const cellName = cell.dataset.cell;

    cellData[cellName] = value;

    cell.textContent = value;

    selectCell(cell);
}
function editCell(cell) {
    if (!cell) {
        return;
    }

    cell.classList.add("editing");

    const oldValue = cellData[cell.dataset.cell] || "";

    cell.textContent = "";

    const input = document.createElement("input");

    input.type = "text";

    input.value = oldValue;

    input.style.width = "100%";
    input.style.height = "100%";
    input.style.border = "none";
    input.style.outline = "none";
    input.style.padding = "0";
    input.style.font = "inherit";

    cell.appendChild(input);

    input.focus();

    input.select();

    function finishEditing() {
        const value = input.value;

        cell.classList.remove("editing");

        saveCell(cell, value);
    }

    input.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();

            finishEditing();

            moveSelection(1, 0);
        }

        if (event.key === "Escape") {
            event.preventDefault();

            cell.classList.remove("editing");

            cell.textContent = oldValue;
        }
    });

    input.addEventListener("blur", function() {
        if (cell.classList.contains("editing")) {
            finishEditing();
        }
    });
}

function attachCellEvents() {
    const cells = document.querySelectorAll("#spreadsheet td");

    cells.forEach(function(cell) {
        cell.addEventListener("click", function() {
            selectCell(cell);
        });
        cell.addEventListener("dblclick", function() {
            editCell(cell);
        });
    });
}
function findCell(cellName) {
    return document.querySelector(
        '#spreadsheet td[data-cell="' + cellName + '"]'
    );
}
function moveSelection(rowChange, columnChange) {
    if (!selectedCell) {
        selectCell(findCell("A1"));

        return;
    }

    const cellName = selectedCell.dataset.cell;

    const match = cellName.match(/^([A-Z]+)(\d+)$/);

    if (!match) {
        return;
    }

    const currentColumnName = match[1];

    const currentRow = parseInt(match[2]);

    let currentColumn = 0;

    for (let i = 0; i < currentColumnName.length; i++) {
        currentColumn =
            currentColumn * 26 +
            (currentColumnName.charCodeAt(i) - 64);
    }

    let newRow = currentRow + rowChange;

    let newColumn = currentColumn + columnChange;

    if (newRow < 1) {
        newRow = 1;
    }

    if (newColumn < 1) {
        newColumn = 1;
    }

    if (newRow > rowCount) {
        newRow = rowCount;
    }

    if (newColumn > columnCount) {
        newColumn = columnCount;
    }

    const newCellName = getCellName(newRow, newColumn);

    const newCell = findCell(newCellName);

    selectCell(newCell);
}

document.addEventListener("keydown", function(event) {
  
    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) {
        return;
    }

    if (!selectedCell) {
        return;
    }

    if (event.key === "ArrowUp") {
        event.preventDefault();

        moveSelection(-1, 0);
    }

    if (event.key === "ArrowDown") {
        event.preventDefault();

        moveSelection(1, 0);
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();

        moveSelection(0, -1);
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();

        moveSelection(0, 1);
    }
    if (event.key === "Enter") {
        event.preventDefault();

        editCell(selectedCell);
    }
});

function addRow() {
    rowCount++;

    createGrid();

    const newCell = findCell(
        getCellName(rowCount, 1)
    );

    selectCell(newCell);
}


function addColumn() {
    columnCount++;

    createGrid();

    const newCell = findCell(
        getCellName(1, columnCount)
    );

    selectCell(newCell);
}


function updateStatus() {
    const statusText = document.querySelector(".status-bar");

    if (!statusText) {
        return;
    }

    const usedCells = Object.keys(cellData).filter(function(cell) {
        return cellData[cell] !== "";
    }).length;

    statusText.innerHTML =
        "<span>Ready</span>" +
        "<span>" + usedCells + " cells</span>";
}

if (formulaInput) {
    formulaInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();

            if (!selectedCell) {
                return;
            }

            saveCell(selectedCell, formulaInput.value);

            moveSelection(1, 0);
        }
    });

    formulaInput.addEventListener("input", function() {
        if (!selectedCell) {
            return;
        }

        cellData[selectedCell.dataset.cell] = formulaInput.value;
    });
}

if (addRowButton) {
    addRowButton.addEventListener("click", function() {
        addRow();
    });
}

if (addColumnButton) {
    addColumnButton.addEventListener("click", function() {
        addColumn();
    });
}

createGrid();
selectCell(findCell("A1"));
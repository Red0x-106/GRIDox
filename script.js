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




function selectCellByName(cellName) {
    const cell = findCell(cellName);

    if (cell) {
        selectCell(cell);
        cell.scrollIntoView({
            block: "nearest",
            inline: "nearest"
        });
    }
}
function getRowFromCell(cellName) {
    const match = cellName.match(/\d+$/);

    if (!match) {
        return 1;
    }

    return parseInt(match[0]);
}
function getColumnFromCell(cellName) {
    const match = cellName.match(/^[A-Z]+/);

    if (!match) {
        return 1;
    }

    const letters = match[0];

    let column = 0;

    for (let i = 0; i < letters.length; i++) {
        column =
            column * 26 +
            (letters.charCodeAt(i) - 64);
    }

    return column;
}

function selectRange(startCell, endCell) {
    if (!startCell || !endCell) {
        return;
    }

    const startRow = getRowFromCell(startCell.dataset.cell);
    const startColumn = getColumnFromCell(startCell.dataset.cell);

    const endRow = getRowFromCell(endCell.dataset.cell);
    const endColumn = getColumnFromCell(endCell.dataset.cell);

    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);

    const minColumn = Math.min(startColumn, endColumn);
    const maxColumn = Math.max(startColumn, endColumn);

    document.querySelectorAll("#spreadsheet td.selected").forEach(function(cell) {
        cell.classList.remove("selected");
    });

    for (let row = minRow; row <= maxRow; row++) {
        for (let column = minColumn; column <= maxColumn; column++) {
            const cellName = getCellName(row, column);
            const cell = findCell(cellName);

            if (cell) {
                cell.classList.add("selected");
            }
        }
    }

    selectedCell = endCell;

    if (nameBox) {
        nameBox.value = endCell.dataset.cell;
    }

    if (formulaInput) {
        formulaInput.value =
            cellData[endCell.dataset.cell] || "";
    }

    updateStatus();
}

let rangeStartCell = null;
let isDragging = false;

document.addEventListener("mousedown", function(event) {
    const cell = event.target.closest("#spreadsheet td");

    if (!cell) {
        return;
    }

    rangeStartCell = cell;
    isDragging = true;

    selectCell(cell);
});

document.addEventListener("mouseover", function(event) {
    if (!isDragging || !rangeStartCell) {
        return;
    }

    const cell = event.target.closest("#spreadsheet td");

    if (!cell) {
        return;
    }

    selectRange(rangeStartCell, cell);
});

document.addEventListener("mouseup", function() {
    isDragging = false;
});

document.addEventListener("keydown", function(event) {
    if (!selectedCell) {
        return;
    }

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) {
        return;
    }

    if (!event.shiftKey) {
        return;
    }

    let rowChange = 0;
    let columnChange = 0;

    if (event.key === "ArrowUp") {
        rowChange = -1;
    }

    if (event.key === "ArrowDown") {
        rowChange = 1;
    }

    if (event.key === "ArrowLeft") {
        columnChange = -1;
    }

    if (event.key === "ArrowRight") {
        columnChange = 1;
    }

    if (rowChange === 0 && columnChange === 0) {
        return;
    }

    event.preventDefault();

    const currentRow = getRowFromCell(selectedCell.dataset.cell);
    const currentColumn = getColumnFromCell(selectedCell.dataset.cell);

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

    const newCell = findCell(
        getCellName(newRow, newColumn)
    );

    if (!newCell) {
        return;
    }

    if (!rangeStartCell) {
        rangeStartCell = selectedCell;
    }

    selectRange(rangeStartCell, newCell);
});

document.addEventListener("keydown", function(event) {
    if (event.key !== "Escape") {
        return;
    }

    if (rangeStartCell) {
        rangeStartCell = null;

        if (selectedCell) {
            selectCell(selectedCell);
        }
    }
});


const cellFormatting = {};

function getCellFormatting(cellName) {
    if (!cellFormatting[cellName]) {
        cellFormatting[cellName] = {
            bold: false,
            italic: false,
            underline: false,
            align: "left"
        };
    }

    return cellFormatting[cellName];
}

function applyCellFormatting(cell) {
    if (!cell) {
        return;
    }

    const formatting = getCellFormatting(cell.dataset.cell);

    cell.style.fontWeight =
        formatting.bold ? "bold" : "normal";

    cell.style.fontStyle =
        formatting.italic ? "italic" : "normal";

    cell.style.textDecoration =
        formatting.underline ? "underline" : "none";

    cell.style.textAlign = formatting.align;
}

function toggleBold() {
    const selectedCells =
        document.querySelectorAll("#spreadsheet td.selected");

    selectedCells.forEach(function(cell) {
        const formatting =
            getCellFormatting(cell.dataset.cell);

        formatting.bold = !formatting.bold;

        applyCellFormatting(cell);
    });
}

function toggleItalic() {
    const selectedCells =
        document.querySelectorAll("#spreadsheet td.selected");

    selectedCells.forEach(function(cell) {
        const formatting =
            getCellFormatting(cell.dataset.cell);

        formatting.italic = !formatting.italic;

        applyCellFormatting(cell);
    });
}

function toggleUnderline() {
    const selectedCells =
        document.querySelectorAll("#spreadsheet td.selected");

    selectedCells.forEach(function(cell) {
        const formatting =
            getCellFormatting(cell.dataset.cell);

        formatting.underline = !formatting.underline;

        applyCellFormatting(cell);
    });
}

function setAlignment(alignment) {
    const selectedCells =
        document.querySelectorAll("#spreadsheet td.selected");

    selectedCells.forEach(function(cell) {
        const formatting =
            getCellFormatting(cell.dataset.cell);

        formatting.align = alignment;

        applyCellFormatting(cell);
    });
}

const boldButton =
    document.getElementById("boldBtn");

if (boldButton) {
    boldButton.addEventListener("click", function() {
        toggleBold();
    });
}


const italicButton =
    document.getElementById("italicBtn");

if (italicButton) {
    italicButton.addEventListener("click", function() {
        toggleItalic();
    });
}

const underlineButton =
    document.getElementById("underlineBtn");

if (underlineButton) {
    underlineButton.addEventListener("click", function() {
        toggleUnderline();
    });
}


const alignLeftButton =
    document.getElementById("alignLeftBtn");

if (alignLeftButton) {
    alignLeftButton.addEventListener("click", function() {
        setAlignment("left");
    });
}
const alignCenterButton =
    document.getElementById("alignCenterBtn");

if (alignCenterButton) {
    alignCenterButton.addEventListener("click", function() {
        setAlignment("center");
    });
}

const alignRightButton =
    document.getElementById("alignRightBtn");

if (alignRightButton) {
    alignRightButton.addEventListener("click", function() {
        setAlignment("right");
    });
}

function getCellValue(cellName, visited = []) {
    const rawValue = cellData[cellName];

    if (rawValue === undefined || rawValue === "") {
        return 0;
    }

    if (!isNaN(rawValue)) {
        return Number(rawValue);
    }


    if (typeof rawValue !== "string" || !rawValue.startsWith("=")) {
        return 0;
    }


    if (visited.includes(cellName)) {
        throw new Error("#CIRC!");
    }

    const newVisited = [...visited, cellName];

    let formula = rawValue.substring(1).toUpperCase();

    formula = formula.replace(/[A-Z]+[0-9]+/g, function(reference) {
        return getCellValue(reference, newVisited);
    });

    return calculateExpression(formula);
}

function calculateExpression(expression) {
    let position = 0;

    function skipSpaces() {
        while (expression[position] === " ") {
            position++;
        }
    }

    function parseNumber() {
        skipSpaces();

        let start = position;

        while (
            position < expression.length &&
            /[0-9.]/.test(expression[position])
        ) {
            position++;
        }

        if (start === position) {
            throw new Error("#VALUE!");
        }

        return Number(expression.slice(start, position));
    }

    function parseFactor() {
        skipSpaces();

        if (expression[position] === "-") {
            position++;
            return -parseFactor();
        }


        if (expression[position] === "(") {
            position++;

            const value = parseExpression();

            skipSpaces();

            if (expression[position] !== ")") {
                throw new Error("#VALUE!");
            }

            position++;

            return value;
        }

        return parseNumber();
    }

    function parseTerm() {
        let value = parseFactor();

        while (true) {
            skipSpaces();

            const operator = expression[position];

            if (operator !== "*" && operator !== "/") {
                break;
            }

            position++;

            const nextValue = parseFactor();

            if (operator === "*") {
                value *= nextValue;
            }

            if (operator === "/") {
                if (nextValue === 0) {
                    throw new Error("#DIV/0!");
                }

                value /= nextValue;
            }
        }

        return value;
    }

    function parseExpression() {
        let value = parseTerm();

        while (true) {
            skipSpaces();

            const operator = expression[position];

            if (operator !== "+" && operator !== "-") {
                break;
            }

            position++;

            const nextValue = parseTerm();

            if (operator === "+") {
                value += nextValue;
            }

            if (operator === "-") {
                value -= nextValue;
            }
        }

        return value;
    }

    const result = parseExpression();

    skipSpaces();

    if (position < expression.length) {
        throw new Error("#VALUE!");
    }

    return result;
}

function getDisplayedValue(cellName) {
    const rawValue = cellData[cellName];

    if (
        rawValue === undefined ||
        rawValue === ""
    ) {
        return "";
    }

    if (
        typeof rawValue === "string" &&
        rawValue.startsWith("=")
    ) {
        try {
            return getCellValue(cellName);
        } catch (error) {
            return error.message;
        }
    }

    return rawValue;
}

function refreshCell(cell) {
    if (!cell) {
        return;
    }

    cell.textContent =
        getDisplayedValue(cell.dataset.cell);

    applyCellFormatting(cell);
}

function refreshAllCells() {
    document
        .querySelectorAll("#spreadsheet td")
        .forEach(function(cell) {
            refreshCell(cell);
        });
}

function refreshAfterFormulaChange() {
    refreshAllCells();

    if (selectedCell) {
        selectedCell.classList.add("selected");
    }

    updateStatus();
}

function saveFormulaCell(cell, value) {
    if (!cell) {
        return;
    }

    const cellName = cell.dataset.cell;

    cellData[cellName] = value;

    refreshAfterFormulaChange();

    selectCell(cell);
}

if (formulaInput) {
    formulaInput.addEventListener("keydown", function(event) {
        if (event.key !== "Enter") {
            return;
        }

        event.preventDefault();

        if (!selectedCell) {
            return;
        }

        saveFormulaCell(
            selectedCell,
            formulaInput.value
        );

        moveSelection(1, 0);
    });

refreshAllCells();
} 
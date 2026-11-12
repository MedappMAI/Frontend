class Interaction
{
    constructor(components, comment, danger)
    {
        this.components = components;
        this.comment = comment;
        this.danger = danger;
    }
}

function getInteractions()
{
    const interactions = [];
    for (let i = 0; i < 15; i++)
    {
        interactions.push(new Interaction("components" + i, "comment" + i, "danger" + i));
    }

    return interactions;
}

function makeInteractionRow(interaction)
{
    const row = document.createElement("div");
    row.className = "interaction-row";

    const bg = document.createElement("img");
    bg.className = "interaction-bg";
    bg.src = "img/rectangle-98.svg";
    row.appendChild(bg);

    const components = document.createElement("div");
    components.className = "interaction-components";
    components.appendChild(document.createTextNode(interaction.components));
    row.appendChild(components);

    const comment = document.createElement("div");
    comment.className = "interaction-comment";
    comment.appendChild(document.createTextNode(interaction.comment));
    row.appendChild(comment);

    const danger = document.createElement("div");
    danger.className = "interaction-danger";
    danger.appendChild(document.createTextNode(interaction.danger));
    row.appendChild(danger);

    return row;
}

function showInteractions()
{
    const list = document.getElementById("interactions-list");
    const elements = list.getElementsByClassName("interaction-row");
    for (let i = elements.length - 1; i >= 0; i--)
    {
        elements[i].remove();
    }

    const interactions = getInteractions();
    for (let i = 0; i < interactions.length; i++)
    {
        const interaction = interactions[i];
        list.appendChild(makeInteractionRow(interaction));
    }
}

function getMedicineOptions()
{
    const options = ["ВВЕДИТЕ ПРЕПАРАТ"];
    for(let i = 0; i < 10; i++)
    {
        options.push("medicine" + i);
    }

    return options;
}

function getDiagnosisOptions()
{
    const options = ["ВВЕДИТЕ ДИАГНОЗ"];
    for(let i = 0; i < 10; i++)
    {
        options.push("diagnosis" + i);
    }

    return options;
}

function deleteDropdown(dropdown)
{
    dropdown.remove();
}

function makeInputDropdown(list, placeholder)
{
    const container = document.createElement("div");
    container.className = "input-dropdown-container";

    const bg = document.createElement("div");
    bg.className = "input-dropdown-bg";
    container.appendChild(bg);

    const dropdown = document.createElement("input");
    dropdown.className = "input-dropdown-text";
    dropdown.placeholder = placeholder;
    dropdown.setAttribute("list", list);
    container.appendChild(dropdown);

    const del = document.createElement("img");
    del.className = "field-arrow";
    del.src = "img/field-arrow.svg";
    del.onclick = function() {
        deleteDropdown(this.parentNode);
    }
    container.appendChild(del);

    return container;
}

function addInputDropdown(listID, dataList, placeholder)
{
    const dropdown = makeInputDropdown(dataList, placeholder);

    const list = document.getElementById(listID);
    const pluses = list.getElementsByClassName("input-plus");

    if(pluses.length > 0)
    {
        list.insertBefore(dropdown, pluses[0]);
    }
    else
    {
        list.appendChild(dropdown);
    }
    dropdown.scrollIntoView();
}

function addMedicineDropdown()
{
    addInputDropdown("medicine-column", "medicine", "ВВЕДИТЕ ПРЕПАРАТ");
}

function addDiagnosisDropdown()
{
    addInputDropdown("diagnosis-column", "diagnosis", "ВВЕДИТЕ ДИАГНОЗ");
}

function addDataList(id, options)
{
    const list = document.createElement("datalist");
    list.id = id;
    for(let i = 0; i < options.length; i++)
    {
        const opt = document.createElement("option");
        opt.value = options[i];
        // opt.appendChild(document.createTextNode(options[i]));
        list.appendChild(opt);
    }

    document.body.appendChild(list);
}

function onLoad()
{
    addDataList("medicine", getMedicineOptions());
    addDataList("diagnosis", getDiagnosisOptions());

    addMedicineDropdown();
    addDiagnosisDropdown();
}

window.addEventListener("load", onLoad);
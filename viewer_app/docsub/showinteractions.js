class Interaction
{
    constructor(components, comment, danger)
    {
        this.components = components;
        this.comment = comment;
        this.danger = danger;
    }
}

medicineOptions = [];
diagnosisOptions = [];

function getSelectedOptionsInDropdowns(listID)
{
    const list = document.getElementById(listID);
    const dropdowns = list.getElementsByClassName("input-dropdown-text");

    const options = [];
    for(let i = 0; i < dropdowns.length; i++)
    {
        if(dropdowns[i].value.length > 0)
        {
            options.push(dropdowns[i].value);
        }
    }

    return options;
}

function getSelectedObjects()
{
    return [...getSelectedOptionsInDropdowns("medicine-column"), ...getSelectedOptionsInDropdowns("diagnosis-column")];
}

async function getInteractions()
{
    const interactions = [];
    const objects = getSelectedObjects();

    if(objects.length == 0)
    {
        throw new Error("Объекты не выбранны.");
    }
    
    const params = new URLSearchParams();
    for(let i = 0; i < objects.length; i++)
    {
        params.append("objects", objects[i]);
    }

    const response = await fetch("http://185.246.118.249:8000/v1/interaction/check?" + params.toString());
    const json = await response.json();

    if(json.interactions != null)
    {
        for(let i = 0; i < json.interactions.length; i++)
        {
            const interaction = json.interactions[i];

            let components = "";
            for(let j = 0; j < interaction.participants.length; j++)
            {
                if(j > 0)
                {
                    components += ", ";
                }

                components += interaction.participants[j].name;
            }
            interactions.push(new Interaction(components, interaction.interaction.comment, interaction.interaction.level));
        }
    }
    else
    {
        let message = "";
        if(json.detail != null)
        {
            message = json.detail.message;

            if(json.detail.missing != null && json.detail.missing.length > 0)
            {
                message += "\n";
                for(let i = 0; i < json.detail.missing.length; i++)
                {
                    if(i > 0)
                    {
                        message += ", ";
                    }

                    message += json.detail.missing[i];
                }
            }
        }

        throw new Error(message);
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

async function showInteractions()
{
    try {
        const interactions = await getInteractions();
        
        const list = document.getElementById("interactions-list");
        const elements = list.getElementsByClassName("interaction-row");
        for (let i = elements.length - 1; i >= 0; i--)
        {
            elements[i].remove();
        }

        for (let i = 0; i < interactions.length; i++)
        {
            const interaction = interactions[i];
            list.appendChild(makeInteractionRow(interaction));
        }
    } catch (error) {
        alert(error.message);
    }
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

async function loadObjects()
{
    const response = await fetch("http://185.246.118.249:8000/v1/object/all");
    const json = await response.json();

    for(let i = 0; i < json.length; i++)
    {
        const obj = json[i];

        if(obj.type == "substance")
        {
            medicineOptions.push(obj.name);
        }
        else if(obj.type == "disease")
        {
            diagnosisOptions.push(obj.name);
        }
    }

    addDataList("medicine", medicineOptions);
    addDataList("diagnosis", diagnosisOptions);
}

function onLoad()
{

    addMedicineDropdown();
    addDiagnosisDropdown();

    loadObjects();
}

window.addEventListener("load", onLoad);
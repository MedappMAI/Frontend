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
            options.push(dropdowns[i].value.trim());
        }
    }

    return options.filter(Boolean);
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
    
    const json = await window.viewerApi.checkInteractions(objects);

    if(Array.isArray(json?.interactions))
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
        let message = "Не удалось получить результат проверки.";
        if(json?.detail?.message)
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

    const fields = {
        "interaction-components": interaction.components,
        "interaction-comment": interaction.comment,
        "interaction-danger": interaction.danger
    };

    for (const [headingID, value] of Object.entries(fields))
    {
        const cell = document.createElement("div");
        cell.dataset.label = document.getElementById(headingID).textContent;
        cell.textContent = value;
        row.appendChild(cell);
    }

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

function makeInputDropdown(list, placeholder)
{
    const container = document.createElement("div");
    container.className = "input-dropdown-container";

    const dropdown = document.createElement("input");
    dropdown.className = "input-dropdown-text";
    dropdown.placeholder = placeholder;
    dropdown.setAttribute("aria-label", placeholder);
    dropdown.setAttribute("list", list);
    container.appendChild(dropdown);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "field-arrow";
    del.textContent = "×";
    del.setAttribute("aria-label", "Удалить поле");
    del.onclick = () => {
        const addButton = container.parentElement.querySelector(".input-plus");
        container.remove();
        addButton.focus();
    };
    container.appendChild(del);

    return container;
}

function addInputDropdown(listID, dataList, placeholder, focus)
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
    if (focus)
    {
        dropdown.querySelector("input").focus();
    }
}

function addMedicineDropdown(focus = true)
{
    addInputDropdown("medicine-column", "medicine", "Введите препарат", focus);
}

function addDiagnosisDropdown(focus = true)
{
    addInputDropdown("diagnosis-column", "diagnosis", "Введите диагноз", focus);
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
    const json = await window.viewerApi.getObjects();
    if (!Array.isArray(json)) throw new Error("Некорректный справочник.");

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

    addMedicineDropdown(false);
    addDiagnosisDropdown(false);

    loadObjects().catch(() => {
        document.getElementById("catalog-status").textContent =
            "Не удалось загрузить справочник из выбранного источника.";
    });
}

window.addEventListener("load", onLoad);
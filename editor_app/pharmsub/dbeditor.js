function makeInteractionRow(interaction)
{
    const row = document.createElement("div");
    row.className = "interaction-row";

    const bg = document.createElement("img");
    bg.className = "interaction-bg";
    bg.src = "img/rectangle-98.svg";
    row.appendChild(bg);

    const components = document.createElement("input");
    components.className = "interaction-components";
    components.placeholder = "Введите текст.";
    components.onchange = (event) => { alert("kill"); };
    row.appendChild(components);

    const comment = document.createElement("input");
    comment.className = "interaction-comment";
    comment.placeholder = "Введите текст.";
    row.appendChild(comment);

    const danger = document.createElement("input");
    danger.className = "interaction-danger";
    danger.placeholder = "Введите текст.";
    row.appendChild(danger);

    return row;
}

function newInteraction()
{
    const row = makeInteractionRow();

    const list = document.getElementById("interactions-list");

    list.appendChild(row);
    row.scrollIntoView();
}
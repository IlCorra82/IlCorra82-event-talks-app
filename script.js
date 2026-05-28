document.addEventListener('DOMContentLoaded', () => {
    const talksListDiv = document.getElementById('talks-list');
    const categorySearchInput = document.getElementById('category-search');
    let allTalks = window.TALK_DATA || [];

    const eventStartTime = new Date();
    eventStartTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const calculateSchedule = (talks) => {
        let currentTime = new Date(eventStartTime);
        const schedule = [];

        talks.forEach((talk, index) => {
            const talkStartTime = new Date(currentTime);
            const talkEndTime = new Date(currentTime.getTime() + talk.duration * 60 * 1000);

            schedule.push({ type: 'talk', ...talk, startTime: talkStartTime, endTime: talkEndTime });
            currentTime = new Date(talkEndTime);

            // Add transition after talk, except for the last one
            if (index < talks.length - 1) {
                // Check if the next talk is after the lunch break
                // Lunch break is 13:20 - 14:20
                if (talk.id === 'talk-3') { // Assuming talk-3 is the last talk before lunch based on the plan
                    let lunchStartTime = new Date(currentTime);
                    lunchStartTime.setHours(13, 20, 0, 0);
                    let lunchEndTime = new Date(lunchStartTime.getTime() + 60 * 60 * 1000);
                    schedule.push({ type: 'lunch', startTime: lunchStartTime, endTime: lunchEndTime });
                    currentTime = new Date(lunchEndTime); // Move current time past lunch
                } else {
                    currentTime = new Date(currentTime.getTime() + 10 * 60 * 1000); // 10 minutes transition
                }
            }
        });
        return schedule;
    };

    const renderSchedule = (scheduleItems) => {
        talksListDiv.innerHTML = ''; // Clear previous schedule

        scheduleItems.forEach(item => {
            if (item.type === 'talk') {
                const talkElement = document.createElement('div');
                talkElement.classList.add('talk-entry');
                talkElement.innerHTML = `
                    <div class="time">${formatTime(item.startTime)} - ${formatTime(item.endTime)}</div>
                    <h3>${item.title}</h3>
                    <div class="speakers">Speaker(s): ${item.speakers.join(', ')}</div>
                    <div class="category">Category: ${item.category.join(', ')}</div>
                    <p class="description">${item.description}</p>
                `;
                talksListDiv.appendChild(talkElement);
            } else if (item.type === 'lunch') {
                const lunchElement = document.createElement('div');
                lunchElement.classList.add('lunch-break');
                lunchElement.innerHTML = `
                    <div class="time">${formatTime(item.startTime)} - ${formatTime(item.endTime)}</div>
                    <h3>Lunch Break</h3>
                `;
                talksListDiv.appendChild(lunchElement);
            }
        });
    };

    const filterTalks = () => {
        const searchTerm = categorySearchInput.value.toLowerCase();
        let filteredTalks = allTalks;

        if (searchTerm) {
            filteredTalks = allTalks.filter(talk =>
                talk.category.some(cat => cat.toLowerCase().includes(searchTerm))
            );
        }

        const scheduledFilteredTalks = calculateSchedule(filteredTalks);
        renderSchedule(scheduledFilteredTalks);
    };

    // Initial render
    const initialSchedule = calculateSchedule(allTalks);
    renderSchedule(initialSchedule);

    categorySearchInput.addEventListener('input', filterTalks);
});

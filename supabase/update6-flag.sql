-- Run ONCE in the Supabase SQL editor: the flag puzzle (question 5) becomes Iceland (confusable with Norway, Denmark, Finland).
update question_bank set text='Rebuild the flag as fast as you can, then name the country!',
 options='["Norway","Iceland","Denmark","Finland"]', correct=1,
 explanation='It was the flag of Iceland: blue with a white-and-red Nordic cross.', extra='IS' where idx=5;

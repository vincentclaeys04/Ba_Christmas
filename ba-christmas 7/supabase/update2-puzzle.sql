-- Run ONCE in the Supabase SQL editor: replaces the flag puzzle (question 5) with a harder Nordic flag.
update question_bank set text='Rebuild the flag as fast as you can, then name the country!',
 options='["Sweden","Finland","Norway","Denmark"]', correct=2,
 explanation='It was the flag of Norway: red with a blue-and-white Nordic cross.', extra='NO' where idx=5;

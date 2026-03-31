const { Command } = require('commander');
const chalk = require('chalk');
const { execSync } = require('child_process');

const program = new Command();

function run(cmd) {
  return execSync(cmd, { encoding: 'utf8', stdio: 'pipe' });
}

program
  .name('ghlp')
  .description('Git workflow helpers')
  .version('1.0.0');

program
  .command('status')
  .description('Enhanced git status')
  .action(() => {
    try {
      const branch = run('git branch --show-current').trim();
      const status = run('git status --short');
      const log = run('git log --oneline -5');
      
      console.log(chalk.cyan(`\n📍 Branch: ${chalk.yellow(branch)}\n`));
      
      if (status) {
        console.log(chalk.bold('Changes:'));
        console.log(status);
      } else {
        console.log(chalk.green('✅ Working directory clean'));
      }
      
      console.log(chalk.bold('\nRecent commits:'));
      console.log(log);
    } catch {
      console.log(chalk.red('❌ Not a git repository'));
    }
  });

program
  .command('undo')
  .description('Undo last commit (keep changes)')
  .action(() => {
    try {
      run('git reset --soft HEAD~1');
      console.log(chalk.green('✅ Last commit undone (changes preserved)'));
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program
  .command('amend')
  .description('Amend last commit with current changes')
  .option('-m, --message <msg>', 'New commit message')
  .action((options) => {
    try {
      run('git add -A');
      const msg = options.message ? `-m "${options.message}"` : '--no-edit';
      run(`git commit --amend ${msg}`);
      console.log(chalk.green('✅ Commit amended'));
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program
  .command('sync')
  .description('Pull latest and push current branch')
  .action(() => {
    try {
      const branch = run('git branch --show-current').trim();
      console.log(chalk.cyan(`Syncing ${branch}...`));
      run('git pull origin ' + branch);
      run('git push origin ' + branch);
      console.log(chalk.green('✅ Sync complete'));
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program
  .command('cleanup')
  .description('Remove merged branches')
  .action(() => {
    try {
      const branches = run('git branch --merged').trim().split('\n');
      const localBranches = branches
        .map(b => b.trim())
        .filter(b => b && !b.startsWith('*') && b !== 'main' && b !== 'master');
      
      if (localBranches.length === 0) {
        console.log(chalk.gray('No merged branches to clean'));
        return;
      }
      
      console.log(chalk.yellow('Deleting merged branches:'));
      localBranches.forEach(branch => {
        try {
          run(`git branch -d "${branch}"`);
          console.log(chalk.green(`  ✓ ${branch}`));
        } catch {
          console.log(chalk.red(`  ✗ ${branch}`));
        }
      });
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program
  .command('changelog')
  .description('Generate changelog from commits')
  .option('-s, --since <date>', 'Since date (YYYY-MM-DD)')
  .action((options) => {
    try {
      const since = options.since ? `--since="${options.since}"` : '';
      const log = run(`git log ${since} --pretty=format:"- %s (%h)" --no-merges`);
      
      if (!log.trim()) {
        console.log(chalk.gray('No commits found'));
        return;
      }
      
      console.log(chalk.cyan('\n📝 Changelog:\n'));
      console.log(log);
      console.log();
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program
  .command('summary')
  .description('Show repo summary')
  .action(() => {
    try {
      const commits = run('git rev-list --count HEAD').trim();
      const branches = run('git branch -a').trim().split('\n').length;
      const contributors = run('git shortlog -sn').trim().split('\n').length;
      const lastCommit = run('git log -1 --format=%cd').trim();
      
      console.log(chalk.cyan('\n📊 Repository Summary:\n'));
      console.log(`Total commits: ${commits}`);
      console.log(`Branches: ${branches}`);
      console.log(`Contributors: ${contributors}`);
      console.log(`Last commit: ${lastCommit}`);
      console.log();
    } catch (error) {
      console.log(chalk.red('❌ Error:', error.message));
    }
  });

program.parse();
